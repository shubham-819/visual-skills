---
name: sketch
description: Use when making a hand-drawn, Excalidraw-style or whiteboard-style chart, diagram, flow, map of ideas or explainer picture.
---

# Sketch

Hand-drawn says "here is the idea", so it suits rough positions, trade-offs, processes, jokes and explanations. If people will read exact values off it, use `clean-chart`, or write the values on.

The lines are loose. The layout is not: edges align, gaps are even, and nothing touches by accident.

## 1. Find the picture

Write the idea in one sentence, then find the shape that already means it: a triangle for "pick two", a slope for a decline, a loop for a cycle, a fork for a choice. Label it in as few words as possible. A picture that needs a paragraph beside it is the wrong picture.

## 2. Draw it

One HTML page with an SVG. The font and the drawing library are in this skill's `assets` folder:

```html
<style>@font-face { font-family: Excalifont; src: url("file://<this skill's folder>/assets/Excalifont.ttf"); }
svg { font-family: Excalifont; fill: #1E1E1E; }</style>
<script src="file://<this skill's folder>/assets/rough.js"></script>
<script>
const pen = rough.svg(svg), ink = { stroke: "#1E1E1E", strokeWidth: 4, roughness: 1, bowing: .8 };
svg.append(pen.line(100, 900, 900, 900, { ...ink, seed: 1 }));     // also rectangle, circle, ellipse, polygon, curve, path
</script>
```

- **Paper** white or warm off-white `#FBFAF7`. **Ink** `#1E1E1E`. **Second grey** `#6B6B66`.
- **Colour only where it means something**, one to three of: blue `#4C6FFF`, orange `#E8743B`, green `#4F9A5B`, red `#D9382E`. Fills are pale and flat, or hatched (`fillStyle: "hachure"`), and never sit behind small text.
- **Give every shape its own fixed `seed`**, or it redraws differently each time.
- **Roughness** 0.7 to 1.3. Lower it for long lines and small shapes, which otherwise look broken.
- **Curves and arrows**: pass a few points to `pen.curve`. An arrowhead is two short lines at the end, angled to match the last stretch.
- **Text** goes in as real SVG text, never roughened. At 1080 wide: about 34px for labels, 52px and up for the main words. The font covers Latin letters. Check any other script, symbol or arrow, because missing ones fall back to a different font.
- **Reserve a box for each label** before drawing, and route arrows through the empty space between boxes.

Real things stay real: put an actual photo, logo, screenshot or official chart on the paper and draw around it. Don't redraw evidence by hand.

## 3. Render and look

```bash
R=<skills folder>/animate/scripts/render.mjs     # the animate skill, next to this one
node $R page.html --check
node $R page.html --out sketch.png --size 1080x1080
```

`--check` finds text on text. Lines through text, arrows that miss their target and lopsided spacing only show when you open the picture, so open it. Then run `declutter` on it, which has a fresh reviewer grade the picture. Skip that only for a quick draft or when the user asks for speed, and say it was skipped.

Done when the idea lands without explanation, no line crosses a word, and arrows start and end where they should. Give the user the image and the page, which can be edited.

To make it move, use `animate`. To add a voice, use `explainer-video`.
