# InteractUp stage

A redesign concept for [InteractUp](https://interactup.in/), built by Krish Sharma for the InteractUp Nexus National Hackathon. It is a competition entry, not InteractUp's official website.

The first screen puts you on stage in front of 6,000 people, one seat for each member InteractUp reports. You get a topic, speak for 30 seconds, and the crowd reacts to your voice.

## Features

- **Speaking booth.** Measures time speaking, longest pause and steadiness of volume in the browser. Sound is never recorded or uploaded. Topics in English and Hindi, plus a timer mode without the microphone.
- **3D hall.** 6,000 people drawn as two instanced meshes, animated on the graphics card. Falls back to a still backdrop, and holds still if the visitor prefers reduced motion.
- **Programme finder.** Three questions lead to one of 13 programmes.
- **Letter builder.** Colleges and companies get an editable letter to copy or share. The page sends nothing itself.
- **Practice history.** Scores stay on the visitor's device and can be cleared.

## Run it

No build step. Serve the folder and open it:

    python -m http.server 8000

Run the tests with Node 22 or later: `npm test`

## Files

| File | Job |
|---|---|
| `js/stage.js` | 3D hall (three.js 0.170) |
| `js/booth.js` | Microphone, countdown and timing |
| `js/analysis.js` | Loudness samples to feedback |
| `js/data.js` | Content, programme matching, letters |
| `js/main.js` | Page behaviour |

Programme and competition details were read from interactup.in on 26 December 2026. three.js is used under the MIT licence (`vendor/three-LICENSE.txt`). Fonts: Dela Gothic One and Figtree, from Google Fonts. Built with help from Claude, an AI assistant by Anthropic.
