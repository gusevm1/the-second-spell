# Editing decisions

[Compare the shots](https://gusevm1.github.io/the-second-spell/) · [All takes](TAKES.md) · [Watch with sound](https://www.youtube.com/watch?v=cMmZNEe65b8)

| Problem | Change | Source |
| --- | --- | --- |
| The first draft spent four seconds setting up the room. | Start with the attack. Skip the 31 setup frames in the new take and retime it. | [First attempt](prompts/second.txt) · [New opening](prompts/duel.txt) |
| The camera held on an empty hall after the black hole. | Follow Frieren around the rim and back toward Ainz. | [Chase](prompts/chase.txt) · [Edit](https://gusevm1.github.io/the-second-spell/#cut-5) |
| A wave appeared between cuts. | Track a deflected beam into the water. Use 32 frames of the new take. | [Transition](prompts/wake.txt) · [Edit](https://gusevm1.github.io/the-second-spell/#cut-6-11) |
| Breaking shields repeated the same action. | Ainz closes two stone blocks around Frieren. She dives through the gap. | [Original](prompts/finale.txt) · [Replacement](prompts/gravity.txt) |
| The beam fired from a collar jewel. | Show the staff head in isolation. Keep frames 17–32 and 54–92 of the replacement. | [Staff](prompts/staff.txt) · [Edit](https://gusevm1.github.io/the-second-spell/#cut-16-19) |
| The destruction looked disconnected from the attack. | Show the rays bending inward, then the black hole above the towers. | [Redirection](prompts/catch.txt) · [Collapse](prompts/cataclysm.txt) |
| Ainz took too long to walk up behind Frieren. | Keep four frames from the approach and add a brief teleport. | [Walk](prompts/footfall.txt) · [Edit](https://gusevm1.github.io/the-second-spell/#cut-24-41) |
| The fingers blurred during the wrist turn. | Raise the hand from the elbow. Use frames 11–41 and 45–71 of the retake, then frames 97–118 of the original walk. | [Retake](prompts/naillift.txt) · [Walk](prompts/silverwalk.txt) · [Edit](https://gusevm1.github.io/the-second-spell/#cut-27) |

## Lighting and sound

The [lighting example](tools/spill.py) samples bright colors, spreads them over nearby surfaces and adds reflections on the wet floor. It limits the effect on dark outlines and white highlights.

Repeated metallic snaps made different spells sound alike. We replaced many with glass resonance, air movement and grinding stone. The score drops out from 46.94 to 50.40 seconds so the collapse plays on its own. [Listen from 00:44](https://www.youtube.com/watch?v=cMmZNEe65b8&t=44s).

## Frame numbers

Frames count from zero at 24 fps. The [cut list](timeline.csv) lists one range per contributing take, in order. In `17-92@19`, frames 17 through 92 are the source bounds. That take enters 19 frames into the section. Ranges can contain skips, repeats and composites.
