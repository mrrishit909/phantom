# Asset contract

## slate.glb
Root empty `Slate`. `SlateBoard` and `SlateStick` share one pivot. Shown (not instanced; a single `<primitive>`) during shot 1 and the intro, hidden for the rest of the timeline.

## dolly-rig.glb
Root empty `DollyRig`. `Rail` (x2), `CameraHousing`, `CameraLens` share one pivot. Shown once as a static set-dressing prop near the back of the stage; the actual virtual camera is the R3F `PerspectiveCamera`, driven independently by the shot list, not parented to this prop.

Both assets are procedural primitive composition from `model/build.py`.
