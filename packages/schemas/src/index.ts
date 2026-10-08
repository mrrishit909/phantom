// PHANTOM: shared types + runtime validators.
export type Shot = { id: string; name: string; fromX: number; fromY: number; fromZ: number; toX: number; toY: number; toZ: number; lensMm: number; fStop: number; lighting: "key" | "practical" | "backlit" | "flat"; durationS: number };
export type LogEntry = { id: string; shotId: string; text: string };

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export function validateShot(r: unknown): r is Shot {
  const o = r as Shot;
  return !!o && typeof o.id === "string" && [o.fromX, o.fromY, o.fromZ, o.toX, o.toY, o.toZ, o.lensMm, o.fStop, o.durationS].every(isNum);
}
export function validateLogEntry(r: unknown): r is LogEntry {
  const o = r as LogEntry;
  return !!o && typeof o.id === "string" && typeof o.shotId === "string" && typeof o.text === "string";
}
