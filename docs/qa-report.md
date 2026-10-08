# QA report

Run on Apple M3 Pro, Chrome (stable), Playwright 1.63, WebGL through SwiftShader. Last full run: 17 e2e passed, 12 unit/API tests passed.

| Matrix row | Covered by | Result |
|---|---|---|
| Intro: first load, skip, reduced motion | demo walk, "reduced motion" test | pass |
| Input: click, keyboard | shot-list selection, "keyboard-only" nav test | pass |
| Input: range (timeline scrub) | "play advances", "out-of-range clamps natively" | pass |
| Input: empty/invalid | idempotent notes POST tested in `apps/api/test/api.test.ts` | pass |
| Scroll: wheel changes world state | wheel-to-shot reuses the volume pattern | by design |
| Camera actually moves (rendered pixels, not just a readout) | "the dolly camera actually moves between shots" (pixel-sample check, following the lesson from blueprint 03) | pass |
| Responsive | 375 px: HUD and readout visible | pass (one size) |
| Motion: reduced | static keyframe list, no GSAP timeline mounted | pass |
| Graphics: success | all WebGL e2e tests | pass |
| Graphics: failure | `?gfx=off` swaps to the poster with zero canvas elements | pass |
| Graphics: slow GPU | SwiftShader median frame 16.7 ms | pass as a bound |
| Visual regression | 5 shots against the poster fallback | pass |
| Performance | `tests/e2e/performance.spec.ts` | pass |

No instance-color bug this time (this blueprint's camera/lens system doesn't use `instanceColor`), but the "camera actually moves" pixel-sample test applies the same lesson from blueprint 03: when a feature's whole point is a visual change, assert on rendered pixels, not only a DOM number.
