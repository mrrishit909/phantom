"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { live, set, state, useStore } from "../store";

// Steps follow blueprint section 2: 0 countdown, 1 flare, 2 practical light, 3 pull back, 4 slate closes, 5 clap->marker, 6 set->previs editor.
const COUNT = [3, 2, 1];
export default function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const [caption, setCaption] = useState(""), [count, setCount] = useState(3), [flash, setFlash] = useState(0);
  const mask = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), tl = useRef<gsap.core.Timeline | null>(null);

  const finish = (instant: boolean) => {
    tl.current?.kill(); document.documentElement.style.setProperty("--mask", "200%"); live.pullback = 1;
    set({ introDone: true, introStep: 99, t: 0 });
    if (instant && root.current) root.current.style.display = "none";
    onDone();
  };

  useEffect(() => {
    if (s.reduced) return;
    gsap.ticker.lagSmoothing(0);
    const t = gsap.timeline({ defaults: { ease: "power1.inOut" }, onComplete: () => finish(false) });
    tl.current = t;
    const flare = { v: 0 }, pull = { v: 0 };
    COUNT.forEach((n, i) => t.call(() => { set({ introStep: 0 }); setCount(n); setCaption("Leader. " + n); }, [], i * 0.8));
    t.call(() => { set({ introStep: 1 }); setCaption("The film burns into a flare."); }, [], 2.4)
      .to(flare, { v: 1, duration: 0.6, onUpdate: () => setFlash(flare.v) }, 2.4)
      .call(() => { set({ introStep: 2 }); setCaption("A practical light inside the set."); }, [], 3.2)
      .to(flare, { v: 0, duration: 1.2, onUpdate: () => setFlash(flare.v) }, 3.2)
      .call(() => { set({ introStep: 3 }); setCaption("Camera pulls back; the rig rolls into frame."); }, [], 4.6)
      .to(pull, { v: 1, duration: 4, onUpdate: () => { live.pullback = pull.v; } }, 4.6)
      .call(() => { set({ introStep: 4 }); setCaption("SCENE 01 - TAKE 01."); }, [], 9)
      .call(() => { set({ introStep: 5 }); setCaption("The clap becomes a timeline marker."); }, [], 10.6)
      .call(() => { set({ introStep: 6 }); setCaption(""); }, [], 11.8)
      .to({ v: 0 }, { v: 160, duration: 1.8, ease: "power2.inOut", onUpdate: function () { document.documentElement.style.setProperty("--mask", `${this.targets()[0].v}%`); } }, 11.8);
    return () => { t.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.reduced]);

  if (s.introDone && !s.reduced) return null;
  if (s.reduced) {
    const frames = [["Leader", "A countdown burns into a flare, then a practical light inside the set."], ["Slate", "SCENE 01, TAKE 01. The camera pulls back as the dolly rig rolls into frame."], ["Previs", "The clap becomes the timeline marker; the set becomes the previs editor."]];
    return (
      <div className="intro intro-static" ref={root} role="dialog" aria-label="Opening story" data-testid="intro">
        <ol>{frames.map(([d, c], i) => <li key={i}><b>{d}</b> {c}</li>)}</ol>
        <button className="btn primary" onClick={() => finish(true)} data-testid="skip-intro">Enter the previs editor</button>
      </div>
    );
  }
  return (
    <div className="intro" ref={root} data-testid="intro" data-step={s.introStep}>
      <div className="intro-dark" style={{ opacity: s.introStep === 0 ? 1 : 0 }} />
      {s.introStep === 0 && <div className="leader-count">{count}</div>}
      <div className="flare" style={{ opacity: flash }} aria-hidden />
      <p className="caption" role="status">{caption}</p>
      <button className="btn skip" onClick={() => { const t = tl.current; if (t && t.time() < 11.8) { live.pullback = 1; t.seek(11.8); } else finish(false); }} data-testid="skip-intro" autoFocus>Skip intro</button>
      <div className="light-mask" ref={mask} aria-hidden />
    </div>
  );
}
