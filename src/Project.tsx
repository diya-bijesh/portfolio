import { useState } from "react";
import { Heart, type Ctx } from "./App";
import type { Project } from "./data";
import { Bead, Cover, Icon, Txt } from "./ui";

export const SECTIONS = ["problem", "solution", "tech", "research"] as const;
export type Section = (typeof SECTIONS)[number];

const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dx = b.x - a.x;
  return Math.abs(dx) < 6 ? `M${a.x} ${a.y}C${a.x + 9} ${a.y + 14} ${b.x + 9} ${b.y - 14} ${b.x} ${b.y}` : `M${a.x} ${a.y}C${a.x + dx / 2} ${a.y + 2} ${b.x - dx / 2} ${b.y - 2} ${b.x} ${b.y}`;
};

/** Beads are parts of the system, threads are data moving between them. Reused by every project. */
export function Graph({ p, sel, pick }: { p: Project; sel: number | null; pick?: (i: number | null) => void }) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const near = (i: number) => sel === null || i === sel || p.edges.some(([a, b]) => (a === sel && b === i) || (b === sel && a === i));
  return <div className={`graph ${pick ? "" : "small"}`}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{p.edges.map(([a, b], i) => <path key={i} d={curve(p.nodes[a], p.nodes[b])} className={sel === null ? "" : a === sel || b === sel ? "on" : "dim"} />)}</svg>
    {pick && !calm && p.edges.map(([a, b], i) => (sel === null || a === sel || b === sel) && <Pulse key={`${i}-${sel}`} d={[p.nodes[a], p.nodes[b]]} i={i} />)}
    {p.nodes.map((n, i) => pick
      ? <button key={i} className={`node ${i === sel ? "sel" : ""} ${near(i) ? "" : "dim"}`} style={{ left: `${n.x}%`, top: `${n.y}%` }} aria-pressed={i === sel} onClick={() => pick(i === sel ? null : i)}><Bead c={n.code} tone={i} /><span><Txt>{n.name}</Txt></span></button>
      : <span key={i} className="node" style={{ left: `${n.x}%`, top: `${n.y}%` }}><Bead c={n.code} tone={i} /></span>)}
  </div>;
}
function Pulse({ d: [a, b], i }: { d: { x: number; y: number }[]; i: number }) {
  // sample the thread so the dot stays on it at any size
  const dx = b.x - a.x, v = Math.abs(dx) < 6;
  const q = v ? [a.x, a.y, a.x + 9, a.y + 14, b.x + 9, b.y - 14, b.x, b.y] : [a.x, a.y, a.x + dx / 2, a.y + 2, b.x - dx / 2, b.y - 2, b.x, b.y];
  const at = (t: number, o: number) => { const u = 1 - t; return u * u * u * q[o] + 3 * u * u * t * q[o + 2] + 3 * u * t * t * q[o + 4] + t * t * t * q[o + 6]; };
  return <i className="pulse" ref={(el) => {
    if (!el) return;
    const an = el.animate(Array.from({ length: 13 }, (_, k) => ({ left: `${at(k / 12, 0)}%`, top: `${at(k / 12, 1)}%`, opacity: k === 0 || k === 12 ? 0 : 1 })), { duration: 1700, iterations: Infinity, delay: i * 180, easing: "linear" });
    return () => an.cancel();
  }} />;
}

export default function ProjectPage({ p, open, setOpen, ...c }: Ctx & { p: Project; open: Section | null; setOpen: (s: Section | null) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const steps = <ol className="steps">{p.steps.map(([a, b]) => <li key={a}><b><Txt>{a}</Txt></b><p><Txt>{b}</Txt></p></li>)}</ol>;
  const panel = (k: Section, title: string, hint: string, body?: React.ReactNode) => (
    <section className={`pn pn-${k}`} style={{ viewTransitionName: `pn-${k}` } as React.CSSProperties}>
      <button className="hit" onClick={() => setOpen(k)} aria-label={`Open ${title}`} /><h2>{title}</h2><p><Txt>{hint}</Txt></p><Icon n="open" />{body}</section>);
  const n = sel === null ? null : p.nodes[sel];

  return <div className="page proj">
    <header className="phead">
      <button className="round" onClick={() => c.go(p.from)} aria-label="Back"><Icon n="left" /></button>
      <div><h1 className={p.title.length > 24 ? "sm" : ""}>{p.title}</h1><p><Txt>{p.sub}</Txt></p></div>
      <Heart id={p.id} {...c} />
      <button className="play big" onClick={() => c.play(p.id)} aria-label={c.isPlaying(p.id) ? "Pause tour" : "Play tour"}><Icon n={c.isPlaying(p.id) ? "pause" : "play"} s={26} /></button>
    </header>
    <div className={`bento ${open ? `is-open o-${open}` : ""}`}>
      {open !== "problem" && panel("problem", "Problem statement", p.hint)}
      {open !== "solution" && panel("solution", "Our solution", "Our approach, step by step", !open && steps)}
      {open !== "tech" && panel("tech", "Tech stack", "Follow the threads", !open && <Graph p={p} sel={null} />)}
      <figure className="pic"><Cover id={p.id} /><figcaption><Txt>[Real screenshot or demo photo goes here]</Txt></figcaption></figure>
      <section className="used"><h2>Relevant tech used</h2><div className="tags">{p.tech.map((t) => <i key={t}><Txt>{t}</Txt></i>)}</div>
        <button className="pill" onClick={() => setOpen(open === "research" ? null : "research")}>{open === "research" ? "Close research" : "Research and links"}</button></section>
      {open && <section className={`pn big pn-${open}`} style={{ viewTransitionName: `pn-${open}` } as React.CSSProperties}>
        <button className="shut" onClick={() => { setSel(null); setOpen(null); }} aria-label="Close"><Icon n="close" /></button>
        {open === "problem" && <><h2>Problem statement</h2><div className="cols">{["Who it affects", "What goes wrong", "Why it matters"].map((h, i) => <div key={h}><h3>{h}</h3><p><Txt>{p.problem[i]}</Txt></p></div>)}</div></>}
        {open === "solution" && <><h2>Our solution</h2>{steps}</>}
        {open === "research" && <><h2>Research and links</h2><ul className="rl">{p.links.map(([a, b]) => <li key={a}><Icon n="link" /><span><b><Txt>{a}</Txt></b><small><Txt>{b}</Txt></small></span></li>)}</ul></>}
        {open === "tech" && <><h2>How it fits together</h2><div className="tech"><Graph p={p} sel={sel} pick={setSel} />
          <aside aria-live="polite">{n ? <><h3 className="g"><Txt>{n.name}</Txt></h3><h4>What it does</h4><p><Txt>{n.does ?? "[Add this]"}</Txt></p><h4>Why we picked it</h4><p><Txt>[Your reason]</Txt></p><h4>Where it sits</h4><p><Txt>{n.sits ?? "[Add this]"}</Txt></p><h4>Talks to</h4><p><Txt>{p.edges.filter((e) => e.includes(sel!)).map(([a, b]) => p.nodes[a === sel ? b : a].name).join(", ")}</Txt></p></>
            : <><h3>Pick a bead</h3><p>Each bead is one part of the system. Each thread is data moving between two parts.</p></>}</aside></div></>}
      </section>}
    </div>
  </div>;
}
