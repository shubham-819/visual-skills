---
name: product-video
description: Use when making a launch, demo, promo or walkthrough video of an app, website, tool or feature from real screens or recordings.
---

# Product video

The viewer sees the product do something they want. Real screens, few words, one story.

Read `animate` for how pages, pacing and rendering work, and `explainer-video` if there is a voice.

## 1. Plan

Get these from the request, the product and its website: who it is for, the one thing it does for them, what they should do next, and where the video will be shown. Ask only for what you can't find.

Outline 3 to 5 scenes:

- **Open** on the product or the result, never on a logo waiting to appear.
- **Middle**: the real task, start to finish. Each scene shows one step or one benefit.
- **Close** on the result, the name and one action.

Each scene has a title of 3 to 8 words and at most one short sentence under it. Use the words a customer would. Leave out hype, invented numbers, made-up quotes, and features that don't work yet.

## 2. Capture the real thing

Run the product and record or screenshot it with safe demo data, at two or three times the size you will show, so close-ups stay sharp. Keep out other tabs, names, emails, keys and private addresses.

Show the whole action: the input, the click, the wait (shortened, not hidden if speed is a claim) and the result. If something doesn't work, tell the user. Never fake a screen. If there is no working product yet, call the pictures a concept on screen.

## 3. Build

- The product's own colours, font, logo and corner style carry the look. Background plain, screen large.
- Show the full screen first, then move in on the part that matters and stay there while it happens. One move at a time: never pan, zoom and drift together.
- Text sits beside the screen, or over a quiet part of it, never on top of the thing being shown.
- Cuts land on an action or a beat. A soft crossfade covers a jump between pages.
- The result stays up long enough to read.

Put screenshots in the page as `<img>`. For footage, extract frames with ffmpeg (`ffmpeg -i clip.mp4 -vf fps=30 frames/%04d.jpg`), load them all before setting `window.READY = true`, and pick the frame from `t`, so every render is exact.

## 4. Render and check

```bash
R=<skills folder>/animate/scripts/render.mjs
node $R page.html --check --size 1920x1080
node $R page.html --sheet sheet.png --count 24 --size 1920x1080
node $R page.html --out launch.mp4 --size 1920x1080 [--audio track.m4a]
```

Look at the sheet for a blank or half-loaded first frame, stretched or blurry screens, private details, and text too small for a phone. Run `declutter` on one frame per scene. Use only music the user supplies or has the right to use.

Done when a stranger could say what the product does and what to do next, and everything shown really happened. Give the user the video, its length, and any scene that used demo data.
