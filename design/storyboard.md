# Storyboard

| t (wall-clock s) | Frame | Shared element forward |
|---|---|---|
| 0.0-2.4 | 3D leader countdown: 3, 2, 1 | the countdown numeral, same typography as the timeline readout |
| 2.4-3.2 | The film burns into a white flare | - |
| 3.2-4.6 | The flare settles into the practical lamp's light inside the set | the same `PracticalLight` prop used post-intro |
| 4.6-9.0 | `live.pullback` animates 0 to 1: the camera pulls back from the subject, the dolly rig rolls into frame | the same `DollyRig` prop, same camera |
| 9.0 | Caption: "SCENE 01, TAKE 01" - the slate is already in frame (it doesn't fade in separately) | the same `Slate` primitive used in shot 1 |
| 10.6 | Caption: "The clap becomes a timeline marker" | - |
| 11.8 | Light mask expands from the slate's screen position, revealing the HUD | the same `--mask` mechanism as every blueprint in this volume |

**Reduced motion** replaces the above with three static captioned frames (Leader, Slate, Previs).
