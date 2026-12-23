---
name: clean-chart
description: Use when making a chart, graph, table, ranking, timeline or comparison graphic to post or share as an image, in a plain, uncluttered style with one clear point.
---

# Clean chart

A stranger scrolling past gets one point from this picture in a few seconds. Everything on it helps them read that point.

## 1. Find the point

Query the real data and look at it before choosing a form. Write the point as one sentence, and check it is true, including any "highest since", "most" or "only". If the data holds two good points, make two graphics.

Then choose whatever form makes that sentence visible at a glance. Bars, lines and scatters are often right. So are a tier list, a slope between two rankings, a calendar of squares, marks strung along one scale, or stacks of real objects standing for amounts. Let the subject suggest it.

## 2. Draw it

One HTML page, usually a single SVG. Start from this look and adapt it to the subject:

- **Page** near-white `#FDFDFC`, **ink** `#171717`, **secondary text** `#6F6F6A`, **ticks** `#8C8C86`, **gridlines** `#ECEBE7`. For a dark version: page `#141413`, ink `#EDECE6`, secondary `#C2C1B9`, gridlines `#262624`.
- **One sans font**, a few sizes. Inter is bundled: `@font-face { font-family: Inter; src: url("file://<this skill's folder>/assets/Inter.woff2"); font-weight: 100 900; }`. If the work belongs to a brand or an existing product, use its font and colours.
- **Colour goes to what the point is about.** The rest is ink or grey. When things have colours people already know (teams, companies, corners), use those. Never rely on colour alone: name the thing too.
- **Names and values sit beside their marks**, with a real logo or picture when there is one. A legend is for when that is impossible.
- **Few, faint gridlines**, or none if every mark carries its value. Never two value scales on one chart. Bars start at zero. Say so on the picture when a scale is logarithmic or cut.
- **Title** short and plain. **A small note** at the bottom: source, dates, what was counted, and any catch a fair reader would want to know. An estimate is marked as one where it is drawn.

The picture takes up nearly all the space. Text is large enough to read on a phone: at 1080 wide, at least 24px for everything, the note included, and the note no paler than the secondary text.

## 3. Take things away

Go through what is on the picture and remove whatever the reader would not miss:

- a line above the title, a subtitle or takeaway repeating the chart, badges, decoration, a second logo
- a number shown twice, such as an axis beside labelled bars, or a callout restating a gap the bars show
- a second chart or fact that serves another point
- words: "Qwen3.5-9B, selected checkpoint" is "Qwen3.5-9B"

Keep what makes it understandable to someone who never saw the data: what was measured, in what unit, and what each mark is.

## 4. Render and look

```bash
R=<skills folder>/animate/scripts/render.mjs     # the animate skill, next to this one
node $R page.html --check --data rows.json
node $R page.html --out chart.png --data rows.json --size 1080x1350
```

`--data` gives the page `window.DATA`. Sizes: 1080x1350 for phone feeds, 1080x1080 square, 1600x900 for slides and articles.

Open the PNG and look at it as that stranger. Fix anything touching, crowded, cut off or off the shared left edge, and compare a few drawn values with the data.

Then run `declutter` on it, which has a fresh reviewer grade the picture. Skip that only for a quick draft or when the user asks for speed, and say it was skipped.

Done when the check is clean, the review has nothing left you accept, the point is obvious from the image alone, and every number matches the data. Give the user the image, the point in one sentence, and anything they should know about the data.

To make it move, use `animate`. For a hand-drawn look, use `sketch`.
