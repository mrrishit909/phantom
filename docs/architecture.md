# Architecture

```
model/build.py ──Blender──> source.blend + exports/{slate,dolly-rig}.glb + renders/poster.png
model/validate.py ─fresh-scene re-import─> exports/validation.json
data/simulators/generate.ts ──> data/generated/{shots,log}.json (seeded, synthetic)
        │                              │
scripts/copy-assets.ts ──────────> apps/web/public/{data,models,posters}
                                       │
apps/web (Next.js 16 static export) ───┘      apps/api (node:http + ws) serves the same JSON on the book's /v1 contract
   App ─ store (external, useSyncExternalStore) ─ Panels (all DOM) + Scene (R3F canvas) + Intro (GSAP)
packages/domain: shots (timeline lookup, camera interpolation, circle-of-confusion math) - pure, tested
packages/schemas: shared types + runtime validators
```

**Scroll/timeline drives dolly motion, not page position.** `state.t` is seconds along the shot timeline; `shotAt(shots, t)` resolves the active shot and 0..1 progress within it, and the camera's position is a smoothstep interpolation between that shot's `from`/`to` points. Lens focal length maps to field of view (`2*atan(sensorHeight/(2*lensMm))`), so switching shots genuinely changes the field of view, not just a label.

**Depth of field.** `circleOfConfusionMm` computes a real (simplified thin-lens) blur-circle diameter from lens/aperture/focus/subject distance, shown as a number in the HUD (`docs/performance-report.md` lists it as not rendered as an actual post-process blur in this slice - documented honestly as a numeric model, not a visual one, to stay inside the performance budget).

**WebGPU.** Ships WebGL2, same reasoning as the rest of the volume.

**Stack substitutions.** The book names Unreal (optional reference) and server-side FFmpeg export; neither is built here. The previs product is browser-only.

**Budgets** (asserted in `tests/e2e/performance.spec.ts`): slate GLB < 15 KB, dolly-rig GLB < 20 KB, gzipped JS < 750 KB, draw calls < 40, triangles < 30,000.

**Not built.** True post-process depth-of-field blur, FFmpeg server-side export, Theatre.js (GSAP covers this slice's timeline needs), auth.
