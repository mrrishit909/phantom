# Phantom: What Does a Lens Change Actually Cost a Camera Move?

A virtual film production and previsualization studio: a five-shot sequence where the camera's field of view, dolly path and practical lighting all read from one timeline value, with real depth-of-field math (not a label) behind every lens and aperture choice.

- Live demo: https://mrrishit909.github.io/projects/phantom/demo/
- Case study: https://mrrishit909.github.io/projects/phantom/

## What is real and what is not

Everything is synthetic: the 5-shot list and script notes come from a deterministic generator. Not built: true post-process depth-of-field blur (modeled numerically, shown as a HUD readout, not rendered), FFmpeg server-side export, auth.

## What is in the repository

One repository with the whole pipeline.
- A scripted asset: `model/build.py` builds a clapperboard slate and a camera dolly rig, exports GLBs, renders a poster.
- A domain model: a shot list with a camera path and lens/aperture per shot, a timeline-lookup function, and real (simplified thin-lens) circle-of-confusion math, all pure and unit-tested.
- A browser runtime where a single timeline value drives camera position (smoothstep interpolation within the active shot), field of view (derived from the shot's lens focal length, not a fixed camera), and the practical light's color (from the shot's lighting cue).
- An intro: a countdown leader that flares into a practical light, pulls back to reveal the dolly rig, and hands off through a light mask centered on the slate.
- Fallbacks: poster for no WebGL, static keyframes for reduced motion.

## Stack

- Blender 4.5 (Python, headless)
- glTF / GLB
- TypeScript
- Next.js 16 (static export)
- React Three Fiber / three.js
- Lens-to-FOV / circle-of-confusion math
- GSAP
- Node (http + ws)
- OpenAPI 3.1
- Playwright
- 12 unit/API tests, 17 e2e tests

## Run it

Needs Node 24.

```
npm ci
npm run seed        # writes the seeded synthetic data
npm run typecheck
npm test            # unit and API tests
npm run build       # static export of the web app
npm run e2e         # Playwright, needs a build
```

`npm run model` rebuilds the 3D assets with Blender 4.5 in the background; the script expects Blender at `~/Applications/Blender.app`.

`apps/api` serves the same data over HTTP and WebSocket for a future server deployment; the public demo is static and does not use it.

## Documents

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/asset-contract.md`](docs/asset-contract.md)
- [`docs/performance-report.md`](docs/performance-report.md)
- [`docs/qa-report.md`](docs/qa-report.md)
