---
name: animate
description: Use when making an animation or motion graphic as a video file (MP4) - an animated chart, a moving diagram, a visual explanation without a voice, a small character. Also the shared renderer that turns any web page into a PNG or MP4.
---

# Animate

Every movement shows the viewer something a still could not: a change over time, a cause, a comparison, a new angle on the same data. If nothing in the piece needs to move, make a still and say so.

For the look, follow a sibling skill: `clean-chart` for data in a plain style, `sketch` for hand-drawn. With a voice, start from `explainer-video`.

## 1. Plan the moments

Write down, before any code:

- **The point**, in one sentence. It is what the last frame says.
- **The moments**: what the viewer learns at each one, and the single thing that moves to teach it.
- **What stays recognisable** from one moment to the next. A dot that becomes a bar must be seen travelling. Never cut between two layouts of the same data.

The first frame already shows something readable, since feeds use it as the thumbnail. The last frame stands alone as a still.

## 2. Build it

Write one HTML page (SVG, HTML or canvas) that sets `window.LENGTH` in seconds and `window.renderAt(t)`, which draws everything for time `t` from `t` alone. No CSS transitions, timers, `Math.random()` or state carried between frames, so any moment can be drawn on its own and looks the same every time.

Keep the timing in one short list near the top of the page: each move's start and end, and each pause, separate from the drawing code. "Slower" then means longer moves with the same pauses.

[references/techniques.md](references/techniques.md) has worked code for the hard parts: drawing a line on, zooming an axis, changing log to linear, keeping moving labels apart, cameras, tilting a flat picture into 3D, wobbling drawings, jointed characters. Read the parts you need. They are pieces to adapt, not layouts to copy.

## 3. Set the pace

Speed comes from what the viewer has to read and follow, so judge it for this piece. No duration is right in general.

- One thing moves at a time, or one group moving as one.
- Moves start and stop gently. A long sweep with many events in it needs a steadier middle, so that busy stretches don't fly past.
- Stop where something important happens, long enough to notice it and read its label.
- Hold the ending long enough to read all of it twice.
- A number shown next to a date or a name is the real value for that date or name at every moment, not one in between. A number counting up on its own may pass through others, but lands exactly.

## 4. Render and look

```bash
R=<this skill's folder>/scripts/render.mjs
node $R page.html --check                             # overlapping or cut-off text, through the whole piece
node $R page.html --sheet sheet.png                   # evenly spaced frames in one image
node $R page.html --sheet sheet.png --at 3.0,3.1,3.2  # close steps through a busy moment
node $R page.html --out film.mp4 --size 1080x1350     # the video, once the frames are right
```

`--data rows.json` gives the page `window.DATA`. `--size` sets the shape (1080x1350 is the default, 1920x1080 for widescreen, 1080x1920 for full-screen phone). The comment at the top of the script lists the rest.

Open the sheet and look. Then step closely through every moment where things cross, swap or change scale, because that is where it breaks and evenly spaced frames miss it. Fix, and look again. `--check` cannot see text on a `<canvas>`, or lines crossing text, so look for those yourself.

Before the final render, run `declutter` on the key frames, which has a fresh reviewer grade them. Skip that only for a quick draft or when the user asks for speed, and say it was skipped.

Done when the overlap check is clean or each remaining report is one you looked at and accept, every busy moment has been stepped through, the numbers on screen match the data, and the MP4 exists at the length you planned. Give the user the video, its length, and anything on screen that is estimated or in between real values.
