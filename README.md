# The Second Spell

**Frieren vs Ainz Ooal Gown**  ·  An unofficial 65-second fan animation made with Kling 4.5.

[Watch on YouTube](https://www.youtube.com/watch?v=cMmZNEe65b8) · [Watch the Short](https://www.youtube.com/shorts/iCFmUuGGXcA) · **[Explore the takes](https://gusevm1.github.io/the-second-spell/)**

[![Frieren and Ainz on opposite sides of a violet ward](stills/edit.jpg)](https://www.youtube.com/watch?v=cMmZNEe65b8)

The cathedral came down in a few seconds. Getting Frieren to glance at her fingernails took two extra shoots.

This is the production archive for a crossover between *Frieren: Beyond Journey’s End* and *Overlord*. It pairs **all 24 rendered takes** with their submitted prompts, including eight alternates. Follow a shot from a 480p draft to the moment it appears in the finished film, or browse the [illustrated take index](TAKES.md) right here on GitHub.

### Three places to start

| Question | Compare |
|---|---|
| How do you get out of a black hole without stopping the fight? | [25-second pass](https://gusevm1.github.io/the-second-spell/#take-duel) → [aerial pickup](https://gusevm1.github.io/the-second-spell/#take-chase) → [escape](https://gusevm1.github.io/the-second-spell/#cut-5) |
| How do you make the collapse feel earned? | [Staff](https://gusevm1.github.io/the-second-spell/#take-staff) → [capture](https://gusevm1.github.io/the-second-spell/#take-catch) → [singularity](https://gusevm1.github.io/the-second-spell/#cut-20) |
| How much does a small gesture matter? | [Alternate wrist turn](https://gusevm1.github.io/the-second-spell/#take-nailturn) → [selected hand lift](https://gusevm1.github.io/the-second-spell/#take-naillift) → [80-frame close-up](https://gusevm1.github.io/the-second-spell/#cut-27) |

Read the [editing notebook](NOTES.md) for frame choices, light, sound and the abandoned chest ending. The [cut list](timeline.csv) covers every frame of the finished widescreen picture.

### Open locally

Download the repository, unzip it and open **index.html**. No server, account or API key required. The viewer works offline apart from external links. Search the prompts, use the arrow keys to switch takes and press Escape to close. The videos contain flashing lights.

- Take previews are silent H.264 copies at 640 × 360, with the complete frame sequence of each available render. The silent edit is 960 × 540. Use YouTube for the 1080p release with sound.
- The [prompt files](prompts/) preserve the submitted creative text. Image numbers refer to the original shot inputs. The reference artwork, private generation records, audio stems and full-resolution masters stay outside the repository. Two unsuccessful requests produced no footage.
- [takes.json](takes.json) holds the notes and requested durations. Each draft includes one frame beyond the requested duration at 24 fps. The viewer retains that frame. [timeline.csv](timeline.csv) uses zero-based starts and frame counts. Take links describe source contributions at section level, including composites.

### Try the lighting pass

With Python 3.10+ and FFmpeg on your PATH, run these commands from the repository root in a virtual environment.

```sh
python3 -m pip install numpy opencv-python-headless
python3 tools/spill.py comparison.mp4 --strength 2
```

The [demo](tools/spill.py) puts the first seven seconds of the source on the left and the relit version on the right. It adapts the color spill and wet-floor reflection from the film. The final grade also used animated masks and shot-specific corrections.

After changing notes, prompts or timing, run `python3 tools/build.py --verify` to rebuild the offline index and check every MP4 with ffprobe. Omit `--verify` to rebuild with just the Python standard library.

### Credits

An independent fan project. Frieren and Ainz Ooal Gown belong to their respective rights holders. No affiliation with or endorsement by the original creators, studios or publishers. Video generation used Kling 4.5 via fal. Editing and finishing used FFmpeg, OpenCV, Real-ESRGAN and Blender. The release includes AI-generated music and effects. This archive documents the process and grants no rights to the underlying characters or third-party artwork.
