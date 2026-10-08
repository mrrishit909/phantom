# Motion bible

## Easing and durations
- Camera: exponential smoothing (`1 - exp(-dt * 3)`) toward each shot's interpolated position, plus a smoothstep ease within the shot's own from/to interpolation, so motion never has a hard corner.
- Intro: linear countdown beats, `power1.inOut` for the flare, linear pullback (reads as a deliberate, steady dolly move rather than an eased web animation).

## Camera rules
- The FOV itself animates (lerped toward the active shot's lens-derived value), so a lens change is a real optical change, not an instant cut, even though the book's cinema grammar permits hard cuts between shots; this slice chose smooth lens transitions for a calmer previs tool, documented as a deliberate deviation from literal shot-to-shot hard cuts.
- Camera always looks at one fixed subject point; only the camera's own position and focal length change per shot, keeping composition legible.

## Scroll mapping
- Wheel over the stage steps one shot per gesture (rate-limited 700ms).
- The Timeline slider in the panel is the one continuous drag surface, writing the same `state.t` seconds value the wheel and shot-list buttons write.

## Reduced-motion equivalents
- Intro: three static captioned frames.
- Post-intro: camera lerp becomes an instant snap (`k=1`).

## Purpose audit
Every animated value maps to the shot timeline (camera position, FOV, practical light color) or direct interaction feedback. No decorative-only animation exists in this product.
