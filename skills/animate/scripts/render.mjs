#!/usr/bin/env node
// Turn a web page into a PNG or an MP4, one exact frame at a time. Needs Node 22+, Chrome and (for video) ffmpeg.
//
//   render.mjs page.html --out chart.png                      still
//   render.mjs page.html --out film.mp4 [--audio voice.wav]   video; the page must set LENGTH and renderAt
//   render.mjs page.html --sheet sheet.png [--count 16]       evenly spaced frames in one image, for review
//   render.mjs page.html --sheet sheet.png --at 2.4,2.6,2.8   chosen moments
//   render.mjs page.html --check                              report overlapping or cut-off text, sampled 5 times a second
//
// Options: --size 1080x1350   --fps 60   --scale 2 (stills only)   --data rows.json (the page reads it as window.DATA)
//
// The page: a still needs nothing. A video sets window.LENGTH (seconds) and window.renderAt(t), which draws the
// whole picture for time t from t alone. If it loads anything besides fonts and <img>, set window.READY = false and
// then true when done. Set CHROME to use a particular browser.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const fail = m => { console.error(m); process.exit(1); };
const [file, ...rest] = process.argv.slice(2), opt = {};
for (let i = 0; i < rest.length; i++) {
  if (!/^--(out|audio|sheet|count|at|check|size|fps|scale|data)$/.test(rest[i])) fail(`unknown option ${rest[i]}`);
  const k = rest[i].slice(2); opt[k] = k === "check" ? true : rest[++i] ?? fail(`--${k} needs a value`);
}
if (!file || !(opt.out || opt.sheet || opt.check)) fail("usage: render.mjs page.html --out FILE.png|FILE.mp4 | --sheet FILE.png | --check   (see the top of this file)");
if (!existsSync(file)) fail(`no such page: ${file}`);
const [W, H] = (opt.size ?? "1080x1350").split("x").map(Number), FPS = Number(opt.fps ?? 60), video = /\.mp4$/i.test(opt.out ?? "");
if (!(W > 0 && H > 0 && FPS > 0)) fail("--size is WIDTHxHEIGHT and --fps a number");
if (video && (W % 2 || H % 2)) fail("a video needs an even width and height");
if (opt.out && !video && !/\.png$/i.test(opt.out)) fail("--out must end in .png or .mp4");
const probe = f => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }));

const CHROME = process.env.CHROME ?? ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(existsSync) ?? fail("Chrome not found; set CHROME to its path");
const tmp = mkdtempSync(join(tmpdir(), "render-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${tmp}/profile`, "--no-first-run", "--hide-scrollbars",
  "--allow-file-access-from-files", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });

let ff = null, done = false;
const part = opt.out + ".part.mp4";      // an earlier video is only replaced by a finished one

// Runs inside the page: text that collides with other text, or leaves the frame.
const FIND = `(() => {
  const seen = [], out = [];
  const alpha = e => { let a = 1; for (; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return 0; a *= +s.opacity; } return a; };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; n = walk.nextNode();) {
    const e = n.parentElement, text = n.data.trim(); if (!text || /^(SCRIPT|STYLE|TITLE|DESC)$/i.test(e.tagName) || alpha(e) < .25) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) { const cut = b.height * .2; if (b.width > 1) seen.push({ block: e.closest("text") ?? e, text: text.slice(0, 40), l: b.left, r: b.right, t: b.top + cut, b: b.bottom - cut }); }
  }
  seen.forEach((a, i) => {
    if (a.l < -1 || a.t < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1) out.push('cut off: "' + a.text + '"');
    for (const b of seen.slice(i + 1)) { if (a.block === b.block) continue;
      const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (w > 2 && h > 2) out.push('overlap: "' + a.text + '" and "' + b.text + '"'); }
  });
  return [...new Set(out)];
})()`;

try {
  const wsUrl = await new Promise((ok, no) => {
    let log = ""; chrome.stderr.on("data", d => { log += d; const m = log.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); });
    chrome.on("error", no); chrome.on("exit", () => no(new Error("Chrome did not start:\n" + log)));
  });
  const targets = await (await fetch(`http://${new URL(wsUrl).host}/json`)).json();
  const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl), waiting = new Map(); let id = 0, broken = null;
  await new Promise(ok => ws.onopen = ok);
  ws.onmessage = ({ data }) => { const m = JSON.parse(data), w = waiting.get(m.id);
    if (m.method === "Runtime.exceptionThrown") broken ??= m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text;
    if (w) { waiting.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } };
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression, awaitPromise = false) => { const r = await send("Runtime.evaluate", { expression, awaitPromise, returnByValue: true });
    if (broken) throw new Error("page error: " + broken);
    if (r.exceptionDetails) throw new Error("page error: " + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)); return r.result.value; };
  const size = scale => send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: scale, mobile: false });
  const shot = async o => Buffer.from((await send("Page.captureScreenshot", { optimizeForSpeed: true, ...o })).data, "base64");
  const save = (f, buf) => { mkdirSync(dirname(resolve(f)), { recursive: true }); writeFileSync(f, buf); console.log(resolve(f)); };

  await send("Runtime.enable"); await send("Page.enable"); await size(1);
  if (opt.data) await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.DATA = ${JSON.stringify(JSON.parse(readFileSync(opt.data, "utf8")))}` });
  await send("Page.navigate", { url: pathToFileURL(resolve(file)).href });
  for (let i = 0; !(await run("location.href !== 'about:blank' && document.readyState === 'complete' && window.READY !== false")); i++) { if (i > 400) throw new Error("the page did not finish loading in 20 s"); await new Promise(r => setTimeout(r, 50)); }
  const length = await run("window.LENGTH ?? 0"), moving = await run("typeof window.renderAt === 'function'");
  const draw = t => moving ? run(`void renderAt(${t})`) : null;
  const settle = () => run("Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]).then(() => true)", true);
  await draw(0); await settle(); await draw(0);
  const missing = await run("[...document.fonts].filter(f => f.status === 'error').map(f => f.family)");
  if (missing.length) throw new Error("font did not load: " + missing.join(", "));
  const last = Math.max(0, length - 1 / FPS);

  if (opt.check) {
    const found = new Map(), step = .2;
    for (let i = 0; i <= Math.ceil(last / step); i++) { const t = Math.min(last, i * step); await draw(t); for (const p of await run(FIND)) found.set(p, [...(found.get(p) ?? []), t]); }
    for (const [p, ts] of found) console.log(`${p}   ${length ? `${ts[0].toFixed(1)}s${ts.length > 1 ? ` to ${ts.at(-1).toFixed(1)}s, ${ts.length} samples` : ""}` : ""}`);
    if (!found.size) console.log("no overlapping or cut-off text"); else process.exitCode = 2;
    if (await run("!!document.querySelector('canvas')")) console.log("note: text drawn on a <canvas> is not checked");
  }

  if (opt.sheet) {
    const n = Number(opt.count ?? 16), at = opt.at ? opt.at.split(",").map(Number) : length ? Array.from({ length: n }, (_, i) => last * i / (n - 1)) : [0];
    const cols = Math.ceil(Math.sqrt(at.length * H / W * 1.2)), dir = join(tmp, "f"); mkdirSync(dir);
    for (const [i, t] of at.entries()) { await draw(t); writeFileSync(join(dir, `${String(i).padStart(3, "0")}.png`), await shot({ format: "png" })); }
    const cell = Math.min(W, Math.floor(2000 / cols)); mkdirSync(dirname(resolve(opt.sheet)), { recursive: true });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(dir, "%03d.png"), "-vf", `scale=${cell}:-1,tile=${cols}x${Math.ceil(at.length / cols)}:padding=6:color=gray`, "-frames:v", "1", opt.sheet]);
    console.log(`${resolve(opt.sheet)}   left to right, seconds: ${at.map(t => t.toFixed(1)).join(" ")}`);
  }

  if (video) {
    if (!moving || !(length > 0)) throw new Error("a video needs window.LENGTH and window.renderAt(t)");
    if (opt.audio) { const a = probe(opt.audio); if (length < a + 1) throw new Error(`the picture ends too early: audio ${a.toFixed(2)} s, LENGTH ${length} s. Set LENGTH to at least ${(a + 1.25).toFixed(2)}`); }
    mkdirSync(dirname(resolve(opt.out)), { recursive: true });
    ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", ...(opt.audio ? ["-i", opt.audio, "-c:a", "aac", "-b:a", "192k"] : []),
      "-vf", "scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", part], { stdio: ["pipe", "inherit", "inherit"] });
    let dead = false; const closed = new Promise(r => ff.on("close", c => { dead = true; r(c); })); ff.stdin.on("error", () => {});
    for (let f = 0, n = Math.round(length * FPS); f < n && !dead; f++) {
      await draw(f / FPS);
      if (!ff.stdin.write(await shot({ format: "jpeg", quality: 97 }))) await Promise.race([new Promise(r => ff.stdin.once("drain", r)), closed]);
    }
    ff.stdin.end(); if (await closed) throw new Error("ffmpeg failed");
    renameSync(part, opt.out); done = true;
    console.log(`${resolve(opt.out)}   ${probe(opt.out).toFixed(1)} s, ${W}x${H}, ${FPS} fps`);
  } else if (opt.out) { await size(Number(opt.scale ?? 2)); await draw(last); save(opt.out, await shot({ format: "png" })); }
  ws.close();
} catch (e) { console.error(e.message); process.exitCode = 1; }
finally {
  if (ff && !done) { ff.kill("SIGKILL"); rmSync(part, { force: true }); }
  chrome.removeAllListeners("exit"); chrome.kill();
  await new Promise(r => chrome.exitCode === null && chrome.signalCode === null && chrome.pid ? chrome.on("exit", r) : r());
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
