import type { Shot, LogEntry } from "@phantom/schemas";
export type Data = { shots: Shot[]; log: LogEntry[] };
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export async function loadData(): Promise<Data> {
  const g = async <T,>(n: string) => (await fetch(`${base}/data/${n}.json`)).json() as Promise<T>;
  const [shots, log] = await Promise.all([g<Shot[]>("shots"), g<LogEntry[]>("log")]);
  return { shots, log };
}
