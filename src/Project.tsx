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

type MapProps = { sel: number | null; pick?: (i: number | null) => void };
function StepNode({ s, i, sel, pick, cls = "" }: MapProps & { s: Step; i: number; cls?: string }) {
  const inner = <>{s.icon ? <IconBead n={s.icon} tone={i} /> : <Bead c={s.code!} tone={i} />}<span className="fl-t"><b>{s.name}</b>{s.sub && <small>{s.sub}</small>}</span></>;
  const c = `fl-n ${cls} ${sel === i ? "sel" : sel === null ? "" : "dim"}`;
  return pick ? <button className={c} aria-pressed={sel === i} aria-label={s.name} onClick={() => pick(sel === i ? null : i)}>{inner}</button> : <div className={c}>{inner}</div>;
}

/** Out along the top row and back along the bottom, so a round trip looks like one. */
function LoopMap({ steps, sel, pick }: MapProps & { steps: Step[] }) {
  const lit = (a: number, b: number) => (sel === a || sel === b ? "on" : "");
  return <div className={`loop ${pick ? "" : "mini-loop"}`}><div className="lp">
    {[0, 1, 2].map((i) => <i key={i} className={`lp-h out ${lit(i, i + 1)}`} style={{ "--c": i, "--w": 1 } as React.CSSProperties} />)}
    <i className={`lp-v ${lit(3, 4)}`} />
    <i className={`lp-h back ${lit(4, 5)}`} style={{ "--c": 1, "--w": 2 } as React.CSSProperties} />
    <i className={`lp-h back ${lit(5, 6)}`} style={{ "--c": 0, "--w": 1 } as React.CSSProperties} />
    <i className="lp-same" />
    {steps.map((s, i) => <span key={s.name} className={i < 4 ? "up" : "low"} style={{ "--c": [0, 1, 2, 3, 3, 1, 0][i] } as React.CSSProperties}><StepNode s={s} i={i} sel={sel} pick={pick} cls="lp-n" /></span>)}
  </div></div>;
}

/** Two sides walking towards the middle, with what keeps it running underneath. */
function MeetMap({ steps, sel, pick }: MapProps & { steps: Step[] }) {
  const lit = (a: number, b: number) => (sel === a || sel === b ? "on" : "");
  return <div className={`loop meet ${pick ? "" : "mini-loop"}`}><div className="lp">
    {[0, 1, 2, 3].map((i) => <i key={i} className={`lp-h ${i < 2 ? "out" : "in"} ${lit(i, i + 1)}`} style={{ "--c": i, "--w": 1 } as React.CSSProperties} />)}
    <svg className="mt-f" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{[30, 50, 70].map((x, i) => <path key={x} className={sel === null ? "" : sel === 2 || sel === 5 + i ? "on" : "dim"} d={`M50 0C50 55 ${x} 45 ${x} 100`} />)}</svg>
    {steps.map((s, i) => <span key={s.name} className={i < 5 ? "up" : "low"} style={{ "--c": i < 5 ? i : i - 4 } as React.CSSProperties}><StepNode s={s} i={i} sel={sel} pick={pick} cls="lp-n" /></span>)}
  </div></div>;
}

/** Three steps, one question, two ways to go. */
function ForkMap({ path: { steps, yes, no }, sel, pick }: MapProps & { path: NonNullable<Project["path"]> }) {
  const node = (i: number) => <StepNode key={i} s={steps[i]} i={i} sel={sel} pick={pick} />;
  const line = (a: number, b: number) => <i key={`l${a}`} className={`fl-l ${sel === a || sel === b ? "on" : ""}`} />;
  const g = (i: number, h: string, v: string) => <g className={sel === null ? "" : sel === 2 || sel === i ? "on" : "dim"}><path className="h" d={h} /><path className="v" d={v} /></g>;
  return <div className={`fpath fork ${pick ? "" : "mini-path"}`}>
    {node(0)}{line(0, 1)}{node(1)}{line(1, 2)}{node(2)}
    <div className="fk-q"><svg className="fl-f" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{g(3, "M0 50C45 50 30 22 100 22", "M50 0C50 60 25 40 25 100")}{g(4, "M0 50C45 50 30 78 100 78", "M50 0C50 60 75 40 75 100")}</svg><em>{yes}</em><em>{no}</em></div>
    <div className="fk-b"><div>{node(3)}</div><div>{node(4)}{line(4, 5)}{node(5)}{line(5, 6)}{node(6)}</div></div>
  </div>;
}

/** A stem that grows from left to right (top to bottom when narrow). Three models branch off, and the winner carries on. */
function GrowMap({ steps, sel, pick }: MapProps & { steps: Step[] }) {
  const wide = [[9, 50], [28, 50], [51, 17], [51, 83], [51, 50], [73, 50], [91, 50]], tall = [[50, 6], [50, 23], [17, 41], [83, 41], [50, 59], [50, 77], [50, 94]];
  const lines = [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6]];
  const cls = (a: number, b: number) => (sel === null ? "" : sel === a || sel === b ? "on" : "dim");
  const path = (at: number[][], v: boolean) => ([a, b]: number[]) => { const [x, y] = at[a], [p, q] = at[b]; return v ? `M${x} ${y}C${x} ${(y + q) / 2} ${p} ${y} ${p} ${q}` : `M${x} ${y}C${(x + p) / 2} ${y} ${x} ${q} ${p} ${q}`; };
  const svg = (at: number[][], v: boolean) => <svg className={v ? "gv" : "gh"} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{lines.map((l) => <path key={l.join()} className={cls(l[0], l[1])} d={path(at, v)(l)} />)}</svg>;
  return <div className={`grow ${pick ? "" : "mini-grow"}`}>{svg(wide, false)}{svg(tall, true)}
    {[[18.5, 16], [39.5, 43], [62, 69.5], [82, 87]].map(([x, y], i) => <i key={x} className={`gw-leaf ${i % 2 ? "b" : ""}`} style={{ "--x": `${x}%`, "--y": `${y}%` } as React.CSSProperties} />)}
    {steps.map((s, i) => <span key={s.name} className={`gw ${i === 2 || i === 3 ? "mid" : ""}`} style={{ "--x": `${wide[i][0]}%`, "--y": `${wide[i][1]}%`, "--vx": `${tall[i][0]}%`, "--vy": `${tall[i][1]}%` } as React.CSSProperties}><StepNode s={s} i={i} sel={sel} pick={pick} /></span>)}
  </div>;
}

/** Picks the right map for projects that run step by step. */
const StepMap = ({ p, ...m }: MapProps & { p: Project }) => p.flow ? <FlowMap flow={p.flow} {...m} /> : p.path!.kind === "loop" ? <LoopMap steps={p.path!.steps} {...m} /> : p.path!.kind === "grow" ? <GrowMap steps={p.path!.steps} {...m} /> : p.path!.kind === "meet" ? <MeetMap steps={p.path!.steps} {...m} /> : <ForkMap path={p.path!} {...m} />;

/** For projects that run in order: a path that splits into the models and joins again. Turns vertical when there is little room. */
function FlowMap({ flow: { before, models, after }, sel, pick }: { flow: NonNullable<Project["flow"]>; sel: number | null; pick?: (i: number | null) => void }) {
  const b = before.length, m = models.length;
  const node = (s: Step, i: number, model = false) => <StepNode key={s.name} s={s} i={i} sel={sel} pick={pick} cls={model ? "fl-m" : ""} />;
  const line = (k: string, lit: boolean) => <i key={k} className={`fl-l ${lit ? "on" : ""}`} />;
  const fan = (out: boolean, end: number) => <svg className="fl-f" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{models.map((x, i) => {
    const at = ((i + 0.5) / m) * 100, c = sel === null ? "" : sel === b + i || sel === end ? "on" : "dim";
    return <g key={x.name} className={c}><path className="h" d={out ? `M0 50C55 50 45 ${at} 100 ${at}` : `M0 ${at}C55 ${at} 45 50 100 50`} /><path className="v" d={out ? `M50 0C50 55 ${at} 45 ${at} 100` : `M${at} 0C${at} 55 50 45 50 100`} /></g>;
  })}</svg>;
  return <div className={`fpath ${pick ? "" : "mini-path"}`}>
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
  const ordered = !!(p.flow || p.path);
  const all = p.flow ? [...p.flow.before, ...p.flow.models, ...p.flow.after] : p.path?.steps ?? [];
  const step = sel === null ? undefined : all[sel];
  const isModel = !!p.flow?.why && sel !== null && p.flow!.models.includes(all[sel]);
  const list = (k: "short" | "long") => <ul className="feats">{p.features!.map((x, i) => <li key={x.name}><IconBead n={x.icon} tone={i} /><div><b>{x.name}</b><p>{x[k]}</p></div></li>)}</ul>;

  return <div className="page proj">
    <header className="phead">
      <button className="round" onClick={() => c.back(p.from)} aria-label="Back" title="Back"><Icon n="left" /></button>
      <div><h1 className={p.title.length > 24 ? "sm" : ""}>{p.title}</h1><p><Txt>{p.sub}</Txt></p></div>
      <Heart id={p.id} {...c} />
      <button className="play big" onClick={() => c.play(p.id)} aria-label="Open the next part" title="Open the next part"><Icon n="play" s={26} /></button>
    </header>
    <div className={`bento ${open ? `is-open o-${open}` : ""}`}>
      {open !== "problem" && panel("problem", "Problem statement", p.hint)}
      {open !== "solution" && panel("solution", "Our solution", p.pitch ?? "Our approach, step by step", !open && (f ? list("short") : steps))}
      {open !== "tech" && panel("tech", "How it works", p.flow ? "From the data to the final answer" : p.path ? "Tap to follow the steps" : f ? "Tap to see what’s behind each part" : "Follow the threads", !open && (ordered ? <StepMap p={p} sel={null} /> : f ? <FeatureMap p={f} sel={null} /> : <Graph p={p} sel={null} />))}
      <figure className="pic"><Cover id={p.id} /></figure>
      <section className="used"><h2>Relevant tech used</h2><div className="tags">{p.tech.map((t) => <i key={t}><Txt>{t}</Txt></i>)}</div>
        {p.app && <a className="pill try" href={p.app} target="_blank" rel="noreferrer">Try the app</a>}
        {p.links.length > 0 && <button className="pill" onClick={() => setOpen(open === "research" ? null : "research")}>{open === "research" ? "Close research" : "Research and links"}</button>}</section>
      {open && <section className={`pn big pn-${open}`} style={{ viewTransitionName: `pn-${open}` } as React.CSSProperties}>
        <button className="shut" onClick={() => { setSel(null); setOpen(null); }} aria-label="Close"><Icon n="close" /></button>
        {open === "problem" && p.story && <><h2>Problem statement</h2><div className="story">{p.story.map((x) => <p key={x}>{x}</p>)}</div></>}
        {open === "problem" && !p.story && <><h2>Problem statement</h2><div className="cols">{["Who it affects", "What goes wrong", "Why it matters"].map((h, i) => <div key={h}><h3>{h}</h3><p><Txt>{p.problem[i]}</Txt></p></div>)}</div></>}
        {open === "solution" && <><h2>Our solution</h2>{f ? <><p className="pitch">{p.pitch}</p>{list("long")}</> : steps}</>}
        {open === "research" && <><h2>Research and links</h2><ul className="rl">{p.links.map(([a, b]) => <li key={a}><Icon n="link" /><span><b><Txt>{a}</Txt></b><small><Txt>{b}</Txt></small></span></li>)}</ul></>}
        {open === "tech" && ordered && <><h2>How it works</h2><div className="tech t-flow"><StepMap p={p} sel={sel} pick={pickFeature} />
          <aside ref={info} aria-live="polite">{step ? <><h3 className="g">{step.name}</h3>{isModel && <h4>{p.flow!.why}</h4>}<ul className="pts">{step.points.map((x) => <li key={x}>{x}</li>)}</ul><h4>{isModel ? "Type" : "Tech behind it"}</h4><div className="tags">{step.tech.map((t) => <i key={t}>{t}</i>)}</div></>
            : <><h3>Tap a bead</h3><p>Follow the path from start to finish.</p>{p.note && <p>{p.note}</p>}</>}</aside></div></>}
        {open === "tech" && f && !ordered && <><h2>How it works</h2><div className="tech"><FeatureMap p={f} sel={sel} pick={pickFeature} />
          <aside ref={info} aria-live="polite">{sel !== null ? <><h3 className="g">{f.features[sel].name}</h3><ul className="pts">{f.features[sel].points.map((x) => <li key={x}>{x}</li>)}</ul><h4>Tech behind it</h4><div className="tags">{f.features[sel].tech.map((t) => <i key={t}>{t}</i>)}</div></>
            : <><h3>Tap a bead</h3><p>Each one is something {p.title} does.</p>{p.note && <p>{p.note}</p>}</>}</aside></div></>}
        {open === "tech" && !f && <><h2>How it fits together</h2><div className="tech"><Graph p={p} sel={sel} pick={setSel} />
          <aside aria-live="polite">{n ? <><h3 className="g"><Txt>{n.name}</Txt></h3><h4>What it does</h4><p><Txt>{n.does ?? "[Add this]"}</Txt></p><h4>Why we picked it</h4><p><Txt>[Your reason]</Txt></p><h4>Where it sits</h4><p><Txt>{n.sits ?? "[Add this]"}</Txt></p><h4>Talks to</h4><p><Txt>{p.edges.filter((e) => e.includes(sel!)).map(([a, b]) => p.nodes[a === sel ? b : a].name).join(", ")}</Txt></p></>
            : <><h3>Pick a bead</h3><p>Each bead is one part of the system. Each thread is data moving between two parts.</p></>}</aside></div></>}
      </section>}
    </div>
  </div>;
}
