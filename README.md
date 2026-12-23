# Visual skills

Six skills that teach a coding agent to make charts, hand-drawn sketches, animations and videos. They work with any subject and any data.

| Skill | What you get |
|---|---|
| `clean-chart` | A plain chart, ranking or comparison with one clear point (PNG) |
| `sketch` | A hand-drawn, Excalidraw-style diagram or explainer picture (PNG) |
| `animate` | An animated chart or motion graphic (MP4) |
| `explainer-video` | A video that explains an idea, with a voice or captions (MP4) |
| `product-video` | A launch or demo video made from real screens (MP4) |
| `declutter` | A review of a finished graphic by a fresh agent, which finds what to remove |

## Install

**Most agents** (Claude Code, Codex, Cursor and others):

```bash
npx skills add shubham-819/visual-skills --skill '*'
```

Add `-g` to install for all your projects instead of the current one.

**Claude Code, as a plugin:**

```
/plugin marketplace add shubham-819/visual-skills
/plugin install visual-skills@visual-skills
```

**By hand:** copy the folders inside `skills/` into your agent's skills folder, such as `~/.claude/skills/`.

Install all six and keep the folders side by side. They share one renderer, which lives in `animate`.

## What you need

- [Node](https://nodejs.org) 22 or newer
- Google Chrome or Chromium
- [ffmpeg](https://ffmpeg.org), for videos and frame previews

Linux and macOS find Chrome in its usual place. Anywhere else, set `CHROME` to the browser's full path. The skills are tested on Linux only. There are no npm packages to install and no keys to set up.

## Use

Name a skill, or just ask for the picture you want:

```
/sketch how a bill becomes a law
/clean-chart the ten busiest airports, from airports.csv
/animate how the top five changed each year, from sales.csv
/declutter chart.png
```

With the Claude Code plugin, names start with the plugin's: `/visual-skills:sketch`.

You get the finished image or video, and the web page it was made from. To change something, ask your agent or edit the page and render it again.

## Render a page yourself

Any web page can become an image or a video:

```bash
node skills/animate/scripts/render.mjs page.html --out chart.png
node skills/animate/scripts/render.mjs page.html --out film.mp4 --size 1080x1350
node skills/animate/scripts/render.mjs page.html --check
```

`--check` reports text that overlaps or is cut off. The top of [render.mjs](skills/animate/scripts/render.mjs) lists every option and what a page needs for video.

## Credits

Much of the method comes from [Adam Holter](https://github.com/adamholter)'s public work and [animation gallery](https://adam.holter.com/animations/). [CREDITS.md](skills/animate/CREDITS.md) lists what came from where. This is an independent project.

## License

[MIT](LICENSE). The bundled files keep their own licenses: Inter and Excalifont (SIL Open Font License 1.1), and rough.js (MIT).
