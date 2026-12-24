# Frieren vs Ainz Ooal Gown

[Watch on YouTube](https://www.youtube.com/watch?v=cMmZNEe65b8) · [Watch the Short](https://www.youtube.com/shorts/iCFmUuGGXcA) · **[Explore the takes](https://gusevm1.github.io/the-second-spell/)**

[![Frieren and Ainz on opposite sides of a violet ward](stills/edit.jpg)](https://www.youtube.com/watch?v=cMmZNEe65b8)

## What changed

This 65-second fan animation used Kling 4.5 for the source footage. The [interactive breakdown](https://gusevm1.github.io/the-second-spell/) compares four early shots with the final edit. Play them together, scrub frame by frame or switch to half speed.

- [All 24 takes](TAKES.md) include submitted prompts and short edit notes. Sixteen contributed footage and eight were cut.
- The [timeline](timeline.csv) connects 29 sections to their source frame ranges. See the [edit notes](NOTES.md) for examples.
- [52 input frames](inputs/) from earlier renders are available in prompt order in the viewer. Other references are identified by role. Original character sheets and anime stills are excluded as separate files.

## Open locally

Download the repository, unzip it and open **index.html**. No server, account or API key required. The viewer works offline apart from external links. Search the prompts, use the arrow keys to switch takes and press Escape to close. The videos contain flashing lights.

- Take previews are silent H.264 copies at 640 × 360, with the complete frame sequence of each available render. The silent edit is 960 × 540. Use YouTube for the 1080p release with sound.
- The [prompt files](prompts/) preserve the submitted creative text. Image numbers refer to the original shot inputs. Private job records, audio stems and full-resolution masters stay outside the repository. Two unsuccessful requests produced no footage.
- [takes.json](takes.json) holds the notes and requested durations. Each draft includes one frame beyond the requested duration at 24 fps. The viewer retains that frame. [timeline.csv](timeline.csv) uses zero-based starts and frame counts. Source ranges include both endpoints.

## Try the lighting pass

With Python 3.10+ and FFmpeg on your PATH, run these commands from the repository root in a virtual environment.

```sh
python3 -m pip install numpy opencv-python-headless
python3 tools/spill.py comparison.mp4 --strength 2
```

The [demo](tools/spill.py) puts the first seven seconds of the source on the left and the relit version on the right. It adapts the color spill and wet-floor reflection from the film. The final grade also used animated masks and shot-specific corrections.

After changing notes, prompts or timing, run `python3 tools/build.py --verify` to rebuild the offline index and check every MP4 with ffprobe. Omit `--verify` to rebuild with just the Python standard library.

## Credits

An independent fan project. Frieren and Ainz Ooal Gown belong to their respective rights holders. No affiliation with or endorsement by the original creators, studios or publishers. Video generation used Kling 4.5 via fal. Editing and finishing used FFmpeg, OpenCV, Real-ESRGAN and Blender. The release includes AI-generated music and effects. This archive documents the process and grants no rights to the underlying characters or third-party artwork.
