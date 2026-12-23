# Techniques

Contents: [basics](#basics) · [draw a line on](#draw-a-line-on) · [zoom an axis](#zoom-an-axis) · [log to linear](#log-to-linear) · [labels that move](#labels-that-move) · [change of form](#change-of-form) · [camera](#camera) · [flat to 3D](#flat-to-3d) · [hand-drawn wobble](#hand-drawn-wobble) · [characters](#characters) · [timing to sound](#timing-to-sound) · [maths scenes](#maths-scenes)

## Basics

```js
const clamp = v => Math.min(1, Math.max(0, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = v => { v = clamp(v); return v < .5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2; };   // gentle start and stop
const during = (t, [a, b]) => ease((t - a) / (b - a));                                       // 0 before, 1 after
const M = { grow: [.5, 3], note: [3.8, 4.3] };                                               // all timing in one place
```

`ease` runs three times faster in the middle than on average. For a sweep past many events use a flatter curve: `v * v * (3 - 2 * v)` peaks at 1.5 times.

## Draw a line on

Data line: cut it at the current position and interpolate the last point, so the head always sits on the line and can carry a label. Any other path: set `pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - k}"`.

Draw a conclusion (a trend, a frontier, a threshold) only after the points it rests on are visible.

## Zoom an axis

Compute the domain from `t`, then place every mark, gridline and tick through that one scale. Fade ticks in and out by how much room they have. Never fade from one finished chart to another.

## Log to linear

Glide through a Box-Cox transform: `p = 0` is log, `p = 1` is linear, and everything between is a real scale, so each mark keeps its order.

```js
const bc = (v, p) => p < 1e-4 ? Math.log(v) : (v ** p - 1) / p;
const x = v => left + width * (bc(v, p) - bc(lo, p)) / (bc(hi, p) - bc(lo, p));
```

A linear axis may start at 0 but a log one cannot, so move `lo` too: `lo = mix(loLog, loLinear, p)`, with the linear end a tiny positive number. Carry both tick sets through the same scale while one fades out and the other in. Hide ticks closer than their own width.

Straight lines on one scale are curves on the other. Redraw fitted lines from many points on every frame.

## Labels that move

Labels that follow marks collide when the marks cross. For a column of end labels:

1. Order them by the values being shown. If those change on every frame, swap two neighbours only once the lead is clear, or they flicker.
2. Push neighbours apart to a minimum gap, many small passes.
3. Smooth each position over time, fast enough that a swap takes about a tenth of a second. That needs history, so run it once for every frame at load and store the track. `renderAt` only looks it up.
4. While two labels pass through each other, fade the less important one out, along with its pointer line.

Give text that crosses a gridline a background-coloured outline: `paint-order: stroke; stroke: <page>; stroke-width: 12px`.

## Change of form

Keep one element per item and interpolate its shape: position, width, height, corner radius. Move first, then change shape, then relabel. Outlines with different point counts must be resampled to the same number of evenly spaced points before blending.

## Camera

Lay everything out once in a large world, then move a view over it: `translate(cx, cy) scale(z) translate(-x, -y)`. Interpolate zoom as `z0 * (z1 / z0) ** k`, so it feels even. Keep sections far enough apart that a close view never shows a neighbour's edge. Check the start, middle and end of every move, and the widest view.

With hundreds or thousands of small pictures in the world, draw them once into one big image and move that. Lay sharp copies over only the few that are ever seen close up, and fade those out as the view widens.

## Flat to 3D

To reveal that a flat picture is one face of something deeper, tilt it and let the new dimension rise:

```js
const project = ([x, y, z], pitch, turn) => {
  const X = x * Math.cos(turn) - y * Math.sin(turn), Y = x * Math.sin(turn) + y * Math.cos(turn);
  const depth = Y * Math.sin(pitch) + z * Math.cos(pitch), s = 4000 / (4000 - depth);        // 4000 = distance to the camera
  return [cx + X * s, cy + (Y * Math.cos(pitch) - z * Math.sin(pitch)) * s];
};
```

Start at `pitch = 0`, where it is exactly the flat picture. Keep labels upright and facing the viewer.

## Hand-drawn wobble

Draw each object in 3 slightly different versions (3 fixed seeds) and cycle them about 10 times a second: `seed + Math.floor(t * 10) % 3`. For a steady line keep one seed per object, because a new seed every frame turns into noise. Randomness always comes from a hash of the object and the version.

## Characters

Nest parts as joints: body, then head, then eyes, each turning about where it is attached. Chain short segments for tails and arms, each following its parent slightly later. Follow-through, blinking and breathing matter more than detail. Paper-cutout and pixel looks step instead of gliding: round `t` to 1/8 or 1/12 s.

## Timing to sound

Get real times from the audio (word timestamps from a transcriber, or beat times), store them as an array in the page, and start each move a touch before its word or exactly on its beat. Pass the file with `--audio`.

## Maths scenes

Equations and function graphs can be done here with KaTeX and SVG. For a long, equation-heavy scene, `realtime-manim` (npm, by Adam Holter) runs Manim-style scenes in the browser. It needs WebGPU and a local web server, and is still experimental, so ask before bringing it in.
