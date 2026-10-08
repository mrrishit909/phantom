// Synthetic PHANTOM shot list and script notes. Deterministic. Not a real production.
import { mkdirSync, writeFileSync } from "node:fs";
import type { Shot, LogEntry } from "../../packages/schemas/src/index.ts";

const shots: Shot[] = [
  { id: "shot-1", name: "Wide establishing", fromX: 0, fromY: 2.2, fromZ: 9, toX: -2, toY: 2.2, toZ: 7, lensMm: 24, fStop: 8, lighting: "flat", durationS: 6 },
  { id: "shot-2", name: "Dolly in on subject", fromX: -2, fromY: 2.2, fromZ: 7, toX: 0, toY: 1.7, toZ: 3.5, lensMm: 35, fStop: 4, lighting: "key", durationS: 7 },
  { id: "shot-3", name: "Close-up", fromX: 0, fromY: 1.7, fromZ: 3.5, toX: 0.4, toY: 1.65, toZ: 2.2, lensMm: 85, fStop: 2, lighting: "key", durationS: 5 },
  { id: "shot-4", name: "Over the shoulder", fromX: 1.2, fromY: 1.8, fromZ: 2.6, toX: 1.0, toY: 1.75, toZ: 2.3, lensMm: 50, fStop: 2.8, lighting: "practical", durationS: 5 },
  { id: "shot-5", name: "Crane reveal", fromX: 0, fromY: 1.8, fromZ: 2.5, toX: 0, toY: 5.5, toZ: 10, lensMm: 28, fStop: 11, lighting: "backlit", durationS: 7 },
];
const log: LogEntry[] = [
  { id: "log-1", shotId: "shot-1", text: "Slate: Scene 01, Take 01. Wide establishing, flat fill for the set reveal." },
  { id: "log-2", shotId: "shot-2", text: "Dolly track laid camera-left. Key light motivated from the practical lamp." },
  { id: "log-3", shotId: "shot-3", text: "85mm for compression; f/2 to isolate the subject from the background." },
  { id: "log-4", shotId: "shot-4", text: "Over-the-shoulder for dialogue coverage; practical lamp visible in frame." },
  { id: "log-5", shotId: "shot-5", text: "Crane up and back for the reveal; backlit for a silhouette finish." },
];
mkdirSync(new URL("../generated", import.meta.url), { recursive: true });
const out = (n: string, v: unknown) => writeFileSync(new URL(`../generated/${n}.json`, import.meta.url), JSON.stringify(v));
out("shots", shots); out("log", log);
console.log(`PHANTOM seeded: ${shots.length} shots, ${log.length} log entries`);
