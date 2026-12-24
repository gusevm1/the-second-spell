# Cutting the duel

[Take index](TAKES.md) · [Interactive archive](https://gusevm1.github.io/the-second-spell/) · [Film with sound](https://www.youtube.com/watch?v=cMmZNEe65b8)

The constraint was simple. Let the room show how hard the mages are fighting. Let their faces show how little they care.

Times below are minutes, seconds and frames at 24 fps. Source ranges in code count from zero and exclude the end. The picture has 1,560 frames in 29 sections. We kept 4,248 draft frames across 24 renders, or 177 seconds of material including alternate scenes.

## 00:15:12 · Escape velocity

The early [four-reference pass](prompts/second.txt) asked one shot to carry staging, costume, spells and action. The [next pass](prompts/duel.txt) assigned more specific jobs to the images, including an eye shadow, the shape of the casting rings and the palette of the impact. The opening worked well enough to keep through frame 371. The black hole brought the motion to a stop.

The [chase pickup](prompts/chase.txt) turns gravity into a way for Frieren to build speed. The red diagonal carries through the join. Later, the [deflection](prompts/wake.txt) sends a pink streak into water and the camera follows the spray. Matching the moving object makes the transition readable even when the camera changes height.

## 00:30:06 · One gesture in 27 frames

The [wrist take](prompts/press.txt) was requested at three seconds. In the edit a downward hand gesture had to land in just over one second. We selected eight frames from source range 2–24, thirteen from 25–49 and six from 50–70. The middle of the gesture gets the most room. The water going flat sells the pressure.

The [long gravity pass](prompts/finale.txt) had Frieren walking under a succession of breaking barriers. After the first shield the next one told us very little. In the [replacement](prompts/gravity.txt) the falling block splits, the halves move sideways and she has to get through the gap. Keeping the stone in view connects all three actions.

## 00:37:00 · Give the spell a source

The 74-frame prism section begins with 19 frames over the dial. Next come 16 frames from the [staff take](prompts/staff.txt) at source indices 17–32 and 39 more from 54–92. Skipping the middle brings the ruby into the firing position sooner.

The staff needed to read as the emitter. A gold return on the cloak and a moving streak across the wet floor connect it to the room. To keep the ink dark, the light pass measures the brightest saturated pixels at low resolution, blurs their colors at two distances and adds less to dark outlines and already-white highlights. Try the [standalone lighting example](tools/spill.py) on the opening.

## 00:43:22 · The collapse

First Ainz folds the colored rays into a small plane. Only then does the camera leave the fighters and reveal the scale of the [singularity](prompts/cataclysm.txt). The same take supplies the first 37 frames of the avalanche. The cut returns to the earlier cathedral footage for the fall.

The sound edit separates glassy resonance, displaced air and stone under load. Repeating the same bright metallic hit on every cast made the spells hard to tell apart. The score drops out from about 46.94 to 50.40 seconds, leaving a breath before the impact and then only the collapse. Listen on [YouTube at 00:44](https://www.youtube.com/watch?v=cMmZNEe65b8&t=44s).

## 00:50:13 · A shorter arrival

A treasure chest once supplied both a [reason to fight](prompts/claim.txt) and a [punchline](prompts/mimic.txt). The [other gag](prompts/flee.txt) pushed the joke even further. We dropped the whole premise. The two of them simply leave.

Even after that change, Ainz spent too long approaching Frieren. The final 96-frame arrival takes 41 frames from the edited crater reveal, four from the tail of the approach and 51 from the two-shot. A brief dark silhouette and two red points of light turn the gap into a teleport.

## 00:58:10 · The hand

The motion in [Silver](prompts/silverwalk.txt) softened the fingers at the exact moment viewers look at them. Two short takes tested a [wrist turn](prompts/nailturn.txt) and a [hand rising into frame](prompts/naillift.txt). The lift won. The finished close-up uses this selection from the processed takes.

```python
lift = [*range(11, 42), *range(45, 72)]
settle = list(range(97, 119))
assert len(lift) == 58 and len(lift) + len(settle) == 80
```

The gap removes three exposures around a doubled little finger. The last 22 frames return to the walk for the settled pose. The pickup was enlarged with Real-ESRGAN AnimeVideo-v3, mixed with a smaller contribution from a Lanczos resize, then color-matched to the walk. A cool moving highlight crosses both sides of the cut.
