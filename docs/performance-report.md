# Performance report

Hardware: Apple M3 Pro laptop, Chrome stable, **software WebGL (SwiftShader)**, 1280 x 800. Command: `node scripts/measure.mjs` after `npm run build` and `node scripts/serve.ts`.

| Measure | Value | Budget |
|---|---|---|
| Transfer (18 requests, uncompressed local server, includes the glTF assets) | 612 KB | n/a |
| JS gzipped (all chunks) | 565 KB | 750 KB |
| slate GLB / dolly-rig GLB | 3.8 KB / 11.3 KB | 15 / 20 KB |
| Draw calls / triangles / geometries | 8 / 134 / 11 | 40 / 30,000 |
| LCP | 3.4 s | none set |
| CLS | 0 | 0.1 |
| Long-task total during load | 2.2 s | none set |
| Median / p95 frame time | 16.7 / 16.7 ms (60 fps, software) | none set |

The scene is deliberately simple (a corner set, two props, one practical light) because the product's weight is in the camera/lens system, not geometric complexity; draw calls stay in the single digits.

Degradation: frame loop pauses when the tab is hidden; `?gfx=off` and WebGL context loss swap to the poster; reduced motion removes the intro timeline and snaps the camera instead of lerping.
