---
name: explainer-video
description: Use when making a video that explains something over time with a script, voice or captions - a whiteboard explainer, data story, concept lesson or narrated walkthrough of an idea.
---

# Explainer video

The viewer finishes able to explain the idea to someone else. The picture does the explaining and the voice points at it.

Read `animate` for how pages, pacing and rendering work, and `sketch` (whiteboard look) or `clean-chart` (plain data look) for the drawing. This skill adds the story and the sound.

## 1. Write the story

Decide who is watching and what they wrongly assume, or can't yet see. Lead them from there:

1. the obvious answer
2. what it misses
3. the idea that fixes it, built up one piece at a time
4. what they can now decide or see

Write the script as you would say it, in short sentences. For each sentence note what changes on screen. A sentence that changes nothing gets cut, or gets a picture. Facts come from sources you have opened, and numbers are worked out from data in code.

Show the user the script before producing the video when it is longer than about a minute or speaks for them.

## 2. Get the voice

In this order: a recording the user supplies, a voice service they already have set up, a free voice model on this machine (Kokoro 82M is small; it has to be installed, so ask first), or no voice with short captions on screen. Never copy a real person's voice without their say-so. Keep keys and voice IDs out of the project.

Once the audio exists, take timings from it and never from a guess: use the service's word timestamps, or a transcriber such as Whisper or Parakeet. Store the start of each sentence in the page and hang every move on those. Spoken pace is usually 130 to 165 words a minute, which is good enough for planning only.

## 3. Build the scenes

- **One canvas beats many slides.** Place sections on one large sheet and move the camera between them, so the viewer keeps their bearings and can see it all together at the end.
- **Things build up.** Draw each piece as it is named and leave it there. What is being talked about is strong, the rest is dimmed.
- **The picture moves just before the word**, then stays still while it is explained. After a dense change, give it a moment to settle.
- **Captions** follow the final audio in natural phrases, in sentence case, always in the same place and clear of the drawing. No bouncing or word-by-word colouring.
- **End on purpose**: the finished picture held for at least a second after the last word.

## 4. Render and check

```bash
R=<skills folder>/animate/scripts/render.mjs
node $R page.html --check --size 1920x1080
node $R page.html --sheet sheet.png --at 0,4.2,9.8 --size 1920x1080       # the start of every sentence
node $R page.html --out film.mp4 --audio voice.wav --size 1920x1080      # refuses if the picture ends too soon after the voice
```

Look at every scene when it is fullest, the middle of every camera move, and the whole sheet if it is ever shown. For each sentence, compare the frame at its start with the words: is the thing being named visible?

Run `declutter` on the fullest frame of each scene.

You cannot hear the result, so say so. Give the user the video, the script, where the facts came from, and ask them to listen once for wrong stress or odd pauses.
