"use client";
import { useEffect, useRef } from "react";
import { circleOfConfusionMm, shotAt, totalDurationS } from "@phantom/domain";
import type { Data } from "../data";
import { set, state, useStore } from "../store";

const go = (t: number) => set({ t, playing: false });

function Readout({ data }: { data: Data }) {
  const s = useStore(), { shot, progress, index } = shotAt(data.shots, s.t);
  const coc = circleOfConfusionMm(shot.lensMm, shot.fStop, 2.4, 2.4 + 2);
  return (
    <dl className="readout" data-testid="readout">
      <div><dt>Shot</dt><dd data-testid="shot-name">{index + 1}. {shot.name}</dd></div>
      <div><dt>Lens</dt><dd>{shot.lensMm}mm</dd></div>
      <div><dt>Aperture</dt><dd>f/{shot.fStop}</dd></div>
      <div><dt>Lighting</dt><dd>{shot.lighting}</dd></div>
      <div><dt>Progress</dt><dd>{Math.round(progress * 100)}%</dd></div>
      <div><dt>Defocus (bg)</dt><dd>{coc.toFixed(2)} mm</dd></div>
    </dl>
  );
}

function ShotList({ data }: { data: Data }) {
  const s = useStore(); let acc = 0;
  return (
    <section aria-labelledby="h-shots"><h2 id="h-shots">Shot List</h2>
      <ul>{data.shots.map((sh, i) => { const start = acc; acc += sh.durationS; const active = s.t >= start && s.t < acc; return (
        <li key={sh.id}><button className={`row ${active ? "on" : ""}`} onClick={() => go(start + 0.01)} data-testid={`shot-${sh.id}`}><b>{i + 1}. {sh.name}</b><span>{sh.lensMm}mm f/{sh.fStop}</span></button></li>
      ); })}</ul>
    </section>
  );
}

function Logbook({ data }: { data: Data }) {
  const s = useStore(), sel = data.log.find((l) => l.id === s.selLog);
  return (
    <section aria-labelledby="h-log"><h2 id="h-log">Script Notes</h2>
      <ul>{data.log.map((l) => <li key={l.id}><button className={`row ${l.id === s.selLog ? "on" : ""}`} onClick={() => set({ selLog: l.id })} data-testid={`log-${l.id}`}>{l.text}</button></li>)}</ul>
      {sel && <aside className="note" data-testid="log-detail"><p>{sel.text}</p></aside>}
    </section>
  );
}

export default function Panels({ data }: { data: Data }) {
  const s = useStore(), total = totalDurationS(data.shots);
  const lock = useRef(0);
  useEffect(() => {
    const onWheel = (e: WheelEvent) => { if ((e.target as Element).closest(".panel,.rail,.intro")) return; const n = performance.now(); if (n - lock.current < 700 || Math.abs(e.deltaY) < 20 || !state.introDone) return; lock.current = n; const { index } = shotAt(data.shots, state.t); let acc = 0; for (let i = 0; i < index; i++) acc += data.shots[i].durationS; const nextIdx = index + (e.deltaY > 0 ? 1 : -1); if (data.shots[nextIdx]) { let start = 0; for (let i = 0; i < nextIdx; i++) start += data.shots[i].durationS; go(start + 0.01); } };
    addEventListener("wheel", onWheel, { passive: true }); return () => removeEventListener("wheel", onWheel);
  }, [data]);
  return (
    <div className="hud" data-testid="hud">
      <header className="top"><span className="brand">PHANTOM</span><span className="gauge" data-testid="gauge">{s.t.toFixed(1)}s / {total}s</span>
        <button className="btn ghost" aria-pressed={s.pauseMotion} onClick={() => set({ pauseMotion: !s.pauseMotion })} data-testid="pause-motion">{s.pauseMotion ? "Resume motion" : "Pause motion"}</button></header>
      <nav className="rail" aria-label="Shots"><ShotList data={data} /></nav>
      <main className="panel" tabIndex={-1}>
        <label className="scrub">Timeline <input type="range" min={0} max={total} step={0.1} value={s.t} onChange={(e) => go(Number(e.target.value))} aria-valuetext={`${s.t.toFixed(1)}s`} data-testid="timeline-scrub" /><output>{s.t.toFixed(1)}s</output></label>
        <div className="transport">
          <button className="btn" onClick={() => set({ playing: !s.playing, t: s.t >= total ? 0 : s.t })} data-testid="play">{s.playing ? "Pause" : "Play"}</button>
          <label>Speed <select value={s.speed} onChange={(e) => set({ speed: Number(e.target.value) })}>{[0.5, 1, 2, 4].map((v) => <option key={v} value={v}>{v}&times;</option>)}</select></label>
          <button className="btn" onClick={() => go(0)} data-testid="reset">Reset</button>
        </div>
        <Readout data={data} />
        <Logbook data={data} />
      </main>
    </div>
  );
}
