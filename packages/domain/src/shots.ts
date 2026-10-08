// PHANTOM: a deterministic shot list and camera/lens math. Not a real production; a plausible, documented stand-in.
import type { Shot } from "@phantom/schemas";

export function totalDurationS(shots: Shot[]): number {
  return shots.reduce((a, s) => a + s.durationS, 0);
}
/** Which shot is active at timeline time t (seconds), and the 0..1 progress within it. */
export function shotAt(shots: Shot[], t: number): { shot: Shot; progress: number; index: number } {
  let acc = 0;
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    if (t < acc + s.durationS || i === shots.length - 1) return { shot: s, progress: Math.max(0, Math.min(1, (t - acc) / s.durationS)), index: i };
    acc += s.durationS;
  }
  throw new Error("empty shot list");
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export function cameraPositionAt(shot: Shot, progress: number): [number, number, number] {
  const ease = progress * progress * (3 - 2 * progress);
  return [lerp(shot.fromX, shot.toX, ease), lerp(shot.fromY, shot.toY, ease), lerp(shot.fromZ, shot.toZ, ease)];
}
/** Circle-of-confusion diameter at the subject plane (simplified thin-lens model), in mm: smaller f-stop and longer lens -> shallower depth of field -> larger blur away from focus. */
export function circleOfConfusionMm(lensMm: number, fStop: number, focusDistanceM: number, subjectDistanceM: number): number {
  const apertureMm = lensMm / fStop;
  const diff = Math.abs(subjectDistanceM - focusDistanceM);
  return Math.max(0, (apertureMm * lensMm * diff) / (focusDistanceM * (subjectDistanceM + 0.001) * 1000));
}
