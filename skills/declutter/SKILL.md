---
name: declutter
description: Use when checking a finished chart, diagram, graphic, slide or video for clutter with a fresh, independent reviewer, or when the user says one looks busy, crowded or confusing.
---

# Declutter

Whoever made a graphic knows what every label is for, so they can't see which ones a stranger would skip. A reviewer who has only the picture can.

## 1. Prepare

- **Still**: the image at the size it will be shown.
- **Video**: 4 to 6 separate full-size frames: the first, each pause, the busiest moment and the last. `animate`'s `render.mjs page.html --at 0,5.9,18 --sheet FILE` finds the moments. Take single frames from an MP4 with `ffmpeg -ss 5.9 -i film.mp4 -frames:v 1 f2.png`.
- **Source**: the data file, brief or article it was made from. If there is none, write "none".

Name the files neutrally (`a.png`, `frame-1.png`), since a file name can give the answer away.

## 2. Get it graded

Start one new sub-agent per graphic, with no shared context, and send exactly this:

```
Follow the instructions in <this skill's folder>/grader.md.
Pictures: <absolute path, or paths in order for a video>
Source: <absolute path, or "none">
```

Nothing else: not what it should show, what you worried about, or what an earlier grader said. The user asked for this review by using the skill, so starting the sub-agent needs no further permission. If sub-agents are not available, tell the user the check could not be independent, follow `grader.md` yourself, and label the result that way.

## 3. Act on it

First compare the grader's **main idea** with the intended one. If they differ, the graphic is saying the wrong thing: fix that before any detail.

Then take each finding in turn. Look at the spot in the picture, and apply it if it holds up. Turn one down only when it would make the graphic untrue or impossible to follow, or goes against something the user asked for, and keep the reason. A caveat about the data may be shortened, but not dropped if the picture would mislead without it.

Change only what was found. Render again, and grade again with a new sub-agent.

## 4. Stop

Stop when a grade comes back with nothing under Remove, Shorten, Add or Fix that you accept, or after three rounds. If the last two rounds pull in opposite directions, keep the simpler version.

Tell the user the clutter score at the start and end, what changed, and what you turned down and why. If you graded something the user made, show the findings first and change it only if they asked for that.
