import { describe, expect, it } from "vitest";
import { shotAt, cameraPositionAt, circleOfConfusionMm, totalDurationS, mulberry32 } from "../src/index.ts";
import { validateShot, validateLogEntry, type Shot } from "@phantom/schemas";

const shots: Shot[] = [
  { id: "a", name: "A", fromX: 0, fromY: 0, fromZ: 0, toX: 10, toY: 0, toZ: 0, lensMm: 35, fStop: 4, lighting: "flat", durationS: 4 },
  { id: "b", name: "B", fromX: 10, fromY: 0, fromZ: 0, toX: 10, toY: 5, toZ: 0, lensMm: 85, fStop: 2, lighting: "key", durationS: 6 },
];

describe("timeline", () => {
  it("totalDurationS sums the shot list", () => expect(totalDurationS(shots)).toBe(10));
  it("shotAt picks the right shot and a clamped progress", () => {
    expect(shotAt(shots, 0).shot.id).toBe("a"); expect(shotAt(shots, 0).progress).toBe(0);
    expect(shotAt(shots, 2).progress).toBeCloseTo(0.5);
    expect(shotAt(shots, 5).shot.id).toBe("b");
    expect(shotAt(shots, 999).shot.id).toBe("b"); expect(shotAt(shots, 999).progress).toBe(1);
  });
  it("throws on an empty shot list", () => expect(() => shotAt([], 0)).toThrow());
});
describe("camera", () => {
  it("interpolates from->to with ease, hitting the endpoints exactly", () => {
    expect(cameraPositionAt(shots[0], 0)).toEqual([0, 0, 0]);
    expect(cameraPositionAt(shots[0], 1)).toEqual([10, 0, 0]);
  });
  it("circle of confusion is 0 exactly at the focus plane and grows away from it", () => {
    expect(circleOfConfusionMm(85, 2, 2.4, 2.4)).toBe(0);
    expect(circleOfConfusionMm(85, 2, 2.4, 10)).toBeGreaterThan(0);
  });
  it("a wider aperture (smaller f-stop) blurs more at the same distance", () => {
    expect(circleOfConfusionMm(85, 1.4, 2.4, 10)).toBeGreaterThan(circleOfConfusionMm(85, 8, 2.4, 10));
  });
});
describe("schemas + rng", () => {
  it("validators reject bad records", () => {
    expect(validateShot(shots[0])).toBe(true);
    expect(validateShot({ ...shots[0], lensMm: "x" })).toBe(false);
    expect(validateLogEntry({ id: "l1", shotId: "a", text: "note" })).toBe(true);
    expect(validateLogEntry({ id: "l1", shotId: 5, text: "note" })).toBe(false);
  });
  it("rng repeats per seed", () => { const a = mulberry32(5), b = mulberry32(5); expect([a(), a()]).toEqual([b(), b()]); });
});
