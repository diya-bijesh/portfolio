import { useRef, useState } from "react";
import { Heart, type Ctx } from "./App";
import type { Feature, Project, Step } from "./data";
import { Bead, Cover, Icon, Txt } from "./ui";

export const SECTIONS = ["problem", "solution", "tech", "research"] as const;
export type Section = (typeof SECTIONS)[number];
/** The parts a project really has: research only shows once there is something to list. */
export const sectionsOf = (p: Project) => SECTIONS.filter((s) => s !== "research" || p.links.length > 0);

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

/** A bead with a picture on it instead of letters. */
const IconBead = ({ n, tone }: { n: string; tone: number }) => <span className={`bead t${tone % 5}`}><Icon n={n} s={26} /></span>;

/** Plain-language map: the input feeds the project, and the project does these things. */
function FeatureMap({ p, sel, pick }: { p: Project & { features: Feature[] }; sel: number | null; pick?: (i: number | null) => void }) {
  const m = p.map ?? { hub: p.title, hubSub: "", icon: "laptop", src: "Input", srcSub: "" };
  const n = p.features.length, y = (i: number) => ((i + 0.5) / n) * 100;
  return <div className={`fmap ${pick ? "" : "mini"}`}>
    {pick && <div className="fsrc"><IconBead n={m.icon} tone={2} /><b>{m.src}</b><small>{m.srcSub}</small></div>}
    {pick && <i className="fline" />}
    <div className="fhub"><b>{m.hub}</b>{pick && <small>{m.hubSub}</small>}</div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{p.features.map((f, i) => <path key={f.name} d={`M0 50C55 50 45 ${y(i)} 100 ${y(i)}`} className={sel === null ? "" : sel === i ? "on" : "dim"} />)}</svg>
    <ul>{p.features.map((f, i) => { const inner = <><IconBead n={f.icon} tone={i} /><span><b>{pick ? f.name : f.tag}</b><small>{f.short}</small></span></>; return (
      <li key={f.name}>{pick ? <button className={sel === i ? "sel" : sel === null ? "" : "dim"} aria-pressed={sel === i} onClick={() => pick(sel === i ? null : i)}>{inner}</button> : <div>{inner}</div>}</li>); })}</ul>
  </div>;
}

/** For projects that run in order: a path that splits into the models and joins again. Turns vertical when there is little room. */
function FlowMap({ flow: { before, models, after }, sel, pick }: { flow: NonNullable<Project["flow"]>; sel: number | null; pick?: (i: number | null) => void }) {
  const b = before.length, m = models.length;
  const node = (s: Step, i: number, model = false) => {
    const inner = <>{s.icon ? <IconBead n={s.icon} tone={i} /> : <Bead c={s.code!} tone={i} />}<span className="fl-t"><b>{s.name}</b>{s.sub && <small>{s.sub}</small>}</span></>;
    const cls = `fl-n ${model ? "fl-m" : ""} ${sel === i ? "sel" : sel === null ? "" : "dim"}`;
    return pick ? <button key={s.name} className={cls} aria-pressed={sel === i} aria-label={s.name} onClick={() => pick(sel === i ? null : i)}>{inner}</button> : <div key={s.name} className={cls}>{inner}</div>;
  };
  const line = (k: string, lit: boolean) => <i key={k} className={`fl-l ${lit ? "on" : ""}`} />;
  const fan = (out: boolean, end: number) => <svg className="fl-f" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{models.map((x, i) => {
    const at = ((i + 0.5) / m) * 100, c = sel === null ? "" : sel === b + i || sel === end ? "on" : "dim";
    return <g key={x.name} className={c}><path className="h" d={out ? `M0 50C55 50 45 ${at} 100 ${at}` : `M0 ${at}C55 ${at} 45 50 100 50`} /><path className="v" d={out ? `M50 0C50 55 ${at} 45 ${at} 100` : `M${at} 0C${at} 55 50 45 50 100`} /></g>;
  })}</svg>;
  return <div className={`fpath ${pick ? "" : "mini-path"} ${m < 5 ? "few" : ""}`}>
    {before.flatMap((s, i) => [i > 0 && line(`b${i}`, sel === i || sel === i - 1), node(s, i)])}
    {b > 0 && fan(true, b - 1)}
    <div className="fl-ms" style={{ "--n": m } as React.CSSProperties}>{models.map((s, i) => node(s, b + i, true))}</div>
    {fan(false, b + m)}
    {after.flatMap((s, i) => [i > 0 && line(`a${i}`, sel === b + m + i || sel === b + m + i - 1), node(s, b + m + i)])}
  </div>;
}

export default function ProjectPage({ p, open, setOpen, ...c }: Ctx & { p: Project; open: Section | null; setOpen: (s: Section | null) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const info = useRef<HTMLElement>(null);
  /** On a phone the details sit under the map, so bring them into view after a tap. */
  const pickFeature = (i: number | null) => {
    setSel(i);
    requestAnimationFrame(() => {
      const box = info.current, map = box?.previousElementSibling;
      if (i === null || !box || !map || box.getBoundingClientRect().top < map.getBoundingClientRect().bottom - 1) return;
      box.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  const steps = <ol className="steps">{p.steps.map(([a, b]) => <li key={a}><b><Txt>{a}</Txt></b><p><Txt>{b}</Txt></p></li>)}</ol>;
  const panel = (k: Section, title: string, hint: string, body?: React.ReactNode) => (
    <section className={`pn pn-${k}`} style={{ viewTransitionName: `pn-${k}` } as React.CSSProperties}>
      <button className="hit" onClick={() => setOpen(k)} aria-label={`Open ${title}`} /><h2>{title}</h2><p><Txt>{hint}</Txt></p><Icon n="open" />{body}</section>);
  const n = sel === null ? null : p.nodes[sel];
  const f = p.features ? (p as Project & { features: Feature[] }) : null;
  const all = p.flow ? [...p.flow.before, ...p.flow.models, ...p.flow.after] : [];
  const step = sel === null ? undefined : all[sel];
  const isModel = !!p.flow?.why && sel !== null && p.flow!.models.includes(all[sel]);
  const list = (k: "short" | "long") => <ul className="feats">{p.features!.map((x, i) => <li key={x.name}><IconBead n={x.icon} tone={i} /><div><b>{x.name}</b><p>{x[k]}</p></div></li>)}</ul>;

  return <div className="page proj">
    <header className="phead">
      <button className="round" onClick={() => c.go(p.from)} aria-label="Back"><Icon n="left" /></button>
      <div><h1 className={p.title.length > 24 ? "sm" : ""}>{p.title}</h1><p><Txt>{p.sub}</Txt></p></div>
      <Heart id={p.id} {...c} />
      <button className="play big" onClick={() => c.play(p.id)} aria-label="Open the next part" title="Open the next part"><Icon n="play" s={26} /></button>
    </header>
    <div className={`bento ${open ? `is-open o-${open}` : ""}`}>
      {open !== "problem" && panel("problem", "Problem statement", p.hint)}
      {open !== "solution" && panel("solution", "Our solution", p.pitch ?? "Our approach, step by step", !open && (f ? list("short") : steps))}
      {open !== "tech" && panel("tech", "How it works", p.flow ? (p.flow.why ? "From the data to the final answer" : "Tap to follow the steps") : f ? "Tap to see what’s behind each part" : "Follow the threads", !open && (p.flow ? <FlowMap flow={p.flow} sel={null} /> : f ? <FeatureMap p={f} sel={null} /> : <Graph p={p} sel={null} />))}
      <figure className="pic"><Cover id={p.id} /></figure>
      <section className="used"><h2>Relevant tech used</h2><div className="tags">{p.tech.map((t) => <i key={t}><Txt>{t}</Txt></i>)}</div>
        {p.links.length > 0 && <button className="pill" onClick={() => setOpen(open === "research" ? null : "research")}>{open === "research" ? "Close research" : "Research and links"}</button>}</section>
      {open && <section className={`pn big pn-${open}`} style={{ viewTransitionName: `pn-${open}` } as React.CSSProperties}>
        <button className="shut" onClick={() => { setSel(null); setOpen(null); }} aria-label="Close"><Icon n="close" /></button>
        {open === "problem" && p.story && <><h2>Problem statement</h2><div className="story">{p.story.map((x) => <p key={x}>{x}</p>)}</div></>}
        {open === "problem" && !p.story && <><h2>Problem statement</h2><div className="cols">{["Who it affects", "What goes wrong", "Why it matters"].map((h, i) => <div key={h}><h3>{h}</h3><p><Txt>{p.problem[i]}</Txt></p></div>)}</div></>}
        {open === "solution" && <><h2>Our solution</h2>{f ? <><p className="pitch">{p.pitch}</p>{list("long")}</> : steps}</>}
        {open === "research" && <><h2>Research and links</h2><ul className="rl">{p.links.map(([a, b]) => <li key={a}><Icon n="link" /><span><b><Txt>{a}</Txt></b><small><Txt>{b}</Txt></small></span></li>)}</ul></>}
        {open === "tech" && p.flow && <><h2>How it works</h2><div className="tech t-flow"><FlowMap flow={p.flow} sel={sel} pick={pickFeature} />
          <aside ref={info} aria-live="polite">{step ? <><h3 className="g">{step.name}</h3>{isModel && <h4>{p.flow.why}</h4>}<ul className="pts">{step.points.map((x) => <li key={x}>{x}</li>)}</ul><h4>{isModel ? "Type" : "Tech behind it"}</h4><div className="tags">{step.tech.map((t) => <i key={t}>{t}</i>)}</div></>
            : <><h3>Tap a bead</h3><p>Follow the path from start to finish.</p>{p.note && <p>{p.note}</p>}</>}</aside></div></>}
        {open === "tech" && f && !p.flow && <><h2>How it works</h2><div className="tech"><FeatureMap p={f} sel={sel} pick={pickFeature} />
          <aside ref={info} aria-live="polite">{sel !== null ? <><h3 className="g">{f.features[sel].name}</h3><ul className="pts">{f.features[sel].points.map((x) => <li key={x}>{x}</li>)}</ul><h4>Tech behind it</h4><div className="tags">{f.features[sel].tech.map((t) => <i key={t}>{t}</i>)}</div></>
            : <><h3>Tap a bead</h3><p>Each one is something {p.title} does.</p>{p.note && <p>{p.note}</p>}</>}</aside></div></>}
        {open === "tech" && !f && <><h2>How it fits together</h2><div className="tech"><Graph p={p} sel={sel} pick={setSel} />
          <aside aria-live="polite">{n ? <><h3 className="g"><Txt>{n.name}</Txt></h3><h4>What it does</h4><p><Txt>{n.does ?? "[Add this]"}</Txt></p><h4>Why we picked it</h4><p><Txt>[Your reason]</Txt></p><h4>Where it sits</h4><p><Txt>{n.sits ?? "[Add this]"}</Txt></p><h4>Talks to</h4><p><Txt>{p.edges.filter((e) => e.includes(sel!)).map(([a, b]) => p.nodes[a === sel ? b : a].name).join(", ")}</Txt></p></>
            : <><h3>Pick a bead</h3><p>Each bead is one part of the system. Each thread is data moving between two parts.</p></>}</aside></div></>}
      </section>}
    </div>
  </div>;
}
