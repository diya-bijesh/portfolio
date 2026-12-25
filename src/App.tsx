import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Intro from "./Intro";
import Course from "./Course";
import { Achievements, Company, Experience, Home, Liked, Profile, Projects, Search, Skills } from "./Pages";
import ProjectPage, { type Section, sectionsOf } from "./Project";
import { albumOf, EMAIL, GITHUB, LINKEDIN, LIBRARY, PROJECTS, project } from "./data";
import { art, Bead, Cover, COVERS, Icon, Txt } from "./ui";

const ROUTES = ["home", "search", "projects", "experience", "achievements", "skills", "profile", "liked", "ebay", "upsmart", "harvard", ...PROJECTS.map((p) => p.id)];
const readHash = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : ""; };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Ctx = {
  go: (r: string) => void; /** The page you came from, or the given one if there is none. */ back: (other: string) => void; play: (id: string) => void; isPlaying: (id: string) => boolean;
  liked: string[]; like: (id: string) => void; recent: string[];
};

/** Morph between two layouts where the browser supports it. */
export function morph(fn: () => void) {
  const d = document as Document & { startViewTransition?: (f: () => void) => unknown };
  if (d.startViewTransition && !calm()) d.startViewTransition(() => flushSync(fn)); else fn();
}
const load = (k: string, d: string[]) => { try { return JSON.parse(localStorage.getItem(k) ?? "") as string[]; } catch { return d; } };
const save = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export default function App() {
  const [route, setRoute] = useState(readHash);
  const [phase, setPhase] = useState<"intro" | "leaving" | "app">(readHash() ? "app" : "intro");
  const seen = useRef(false);
  const [liked, setLiked] = useState(() => load("diya-liked-2", ["shiftmate", "invoice"]));
  const [recent, setRecent] = useState(() => load("diya-albums", ["projects", "experience", "skills"]));
  const [filter, setFilter] = useState<string | null>(null);
  const [slim, setSlim] = useState(false);
  const [side, setSide] = useState(true);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => (project(readHash()) ? readHash() : "shiftmate"));
  const [shuffle, setShuffle] = useState(false);
  const [open, setOpen] = useState<Section | null>(null);
  const want = useRef<Section | null>(null); // the part to open once a clicked project has loaded
  const trail = useRef<string[]>(readHash() ? [readHash()] : []); // pages opened so far, so Back really goes back
  const typed = useRef(""); // last search, kept for when someone comes back to it
  const main = useRef<HTMLElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const f = () => {
      const r = readHash();
      setRoute(r); setOpen(want.current); want.current = null;
      if (project(r)) setNow(r);
      const tr = trail.current, returning = tr[tr.length - 2] === r;
      if (!r) trail.current = []; else if (returning) tr.pop(); else if (tr[tr.length - 1] !== r) tr.push(r);
      setQuery(r === "search" && returning ? typed.current : "");
      setPhase((p) => (r ? "app" : p === "app" ? "intro" : p));
      main.current?.scrollTo(0, 0);
      const a = albumOf(r);
      if (LIBRARY.some((l) => l.id === a)) setRecent((q) => { const n = [a, ...q.filter((x) => x !== a)].slice(0, 6); save("diya-albums", n); return n; });
    };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);

  const go = useCallback((r: string) => { location.hash = r; }, []);
  const back = useCallback((other: string) => go(trail.current[trail.current.length - 2] ?? other), [go]);
  const enter = () => {
    seen.current = true;
    if (calm()) return go("home");
    setPhase("leaving");
    setRoute("home");
    setTimeout(() => { go("home"); setPhase("app"); }, 1500);
  };

  // ---- player: moves only when someone clicks. Play opens the next part of a project. ----
  const cur = project(now)!;
  const parts = sectionsOf(cur);
  const at = route === now && open ? parts.indexOf(open) + 1 : 0; // 0 is the overview
  const show = (id: string, s: Section | null) => {
    if (route === id) return morph(() => setOpen(s));
    want.current = s; go(id);
  };
  const seek = (i: number) => show(now, i ? parts[i - 1] : null);
  const step = (d: number) => {
    const i = PROJECTS.findIndex((p) => p.id === now);
    let j = (i + d + PROJECTS.length) % PROJECTS.length;
    if (shuffle) while (j === i) j = Math.floor(Math.random() * PROJECTS.length);
    if (project(route)) go(PROJECTS[j].id); else setNow(PROJECTS[j].id);
  };
  const play = (id: string) => {
    const pid = project(id) ? id : id === "upsmart" ? "forkd" : id === "ebay" || id === "experience" ? "invoice" : id === "insider" ? "insider-threat" : id === "liked" ? liked[0] ?? "shiftmate" : "shiftmate";
    if (route === pid) seek((at + 1) % (parts.length + 1)); else show(pid, null); // always land on the overview first
  };
  const like = (id: string) => setLiked((l) => { const n = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; save("diya-liked-2", n); return n; });
  const ctx: Ctx = { go, back, play, isPlaying: () => false, liked, like, recent };

  const next = PROJECTS[(PROJECTS.findIndex((p) => p.id === now) + 1) % PROJECTS.length];
  const onProject = !!project(route);
  const showSide = side && !onProject && route !== "harvard";
  const p = project(route);
  const mainTint = route === "home" ? "#17703c" : COVERS[route]?.tint ?? "#333";
  const lib = LIBRARY.filter((l) => !l.inside && (!filter || l.kind === filter));

  const shell = (
    <div className={`shell ${slim ? "slim" : ""} ${showSide ? "" : "noside"} ${phase === "leaving" ? "reveal" : ""}`}>
      <header className="top">
        <button className="logo" onClick={() => go("")} aria-label="Back to the scrapbook" title="Back to the scrapbook"><Bead c="D" tone={0} /></button>
        <div className="mid">
          <button className={`round ${route === "home" ? "on" : ""}`} onClick={() => go("home")} aria-label="Home"><Icon n="home" s={24} fill={route === "home"} /></button>
          <label className="find">
            <Icon n="search" s={22} />
            <input id="search" ref={searchBox} value={query} placeholder="What do you want to explore?" autoComplete="off"
              onFocus={() => route !== "search" && go("search")} onChange={(e) => { typed.current = e.target.value; setQuery(e.target.value); }} />
            {query && <button onClick={() => { typed.current = ""; setQuery(""); searchBox.current?.focus(); }} aria-label="Clear search"><Icon n="close" s={18} /></button>}
          </label>
        </div>
        <div className="end">
          <button className="pill white" onClick={() => go("profile")}>Contact Diya</button>
          <button className="text" onClick={() => go("")}>Scrapbook</button>
          <button className="me" onClick={() => go("profile")} aria-label="Profile" title="Diya">D</button>
        </div>
      </header>

      <nav className="lib panel" aria-label="Your Library">
        <div className="lib-h"><button onClick={() => setSlim(!slim)} title={slim ? "Expand" : "Collapse"} aria-expanded={!slim}><Icon n="library" s={24} /><b>Your Library</b></button></div>
        <div className="chips">
          {filter && <button className="chip x" onClick={() => setFilter(null)} aria-label="Clear filter"><Icon n="close" s={14} /></button>}
          {["Albums", "Playlists"].filter((c) => !filter || c === filter).map((c) => <button key={c} className={`chip ${filter === c ? "on" : ""}`} onClick={() => setFilter(filter === c ? null : c)}>{c}</button>)}
        </div>
        <ul>
          {lib.map((l) => (
            <li key={l.id}><button className={albumOf(route) === l.id ? "on" : ""} onClick={() => go(l.id)} title={slim ? l.title : undefined}>
              <Cover id={l.id} round={l.kind === "Artist"} />
              <span><b className={onProject && albumOf(now) === l.id ? "g" : ""}>{l.title}</b><small>{l.id === "liked" ? `Playlist • ${liked.length} saved` : l.sub}</small></span>
            </button></li>
          ))}
        </ul>
      </nav>

      <main className="main panel" ref={main} style={{ "--tint": mainTint } as React.CSSProperties}>
        {route === "home" && <Home {...ctx} />}
        {route === "search" && <Search {...ctx} q={query} />}
        {route === "projects" && <Projects {...ctx} />}
        {route === "liked" && <Liked {...ctx} />}
        {route === "experience" && <Experience {...ctx} />}
        {(route === "ebay" || route === "upsmart") && <Company {...ctx} id={route} />}
        {route === "achievements" && <Achievements {...ctx} />}
        {route === "harvard" && <Course {...ctx} />}
        {route === "skills" && <Skills {...ctx} />}
        {route === "profile" && <Profile {...ctx} />}
        {p && <ProjectPage key={p.id} {...ctx} p={p} open={open} setOpen={(s) => morph(() => setOpen(s))} />}
      </main>

      {showSide && (
        <aside className="npv panel" aria-label="Now exploring">
          <div className="npv-h"><b>{cur.title}</b><button onClick={() => setSide(false)} aria-label="Close panel"><Icon n="close" /></button></div>
          <button className="npv-art" onClick={() => go(cur.id)} aria-label={`Open ${cur.title}`}><Cover id={cur.id} /></button>
          <div className="npv-t"><div><h2>{cur.title}</h2><p><Txt>{cur.sub}</Txt></p></div><Heart id={cur.id} {...ctx} /></div>
          <section className="artist">
            <button onClick={() => go("profile")}><span className="artist-pic"><img src={art("me")} alt="Diya smiling" /><b>About the artist</b></span></button>
            <h3>Diya Bijesh</h3>
            <p>B.Tech in Computer Science and Engineering (Data Science) at VIT. Former AI Engineering Intern at eBay.</p>
            <ul className="links">
              <li><a href={`mailto:${EMAIL}`}><Icon n="mail" /> Gmail</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noreferrer"><Icon n="link" /> LinkedIn</a></li>
              <li><a href={GITHUB} target="_blank" rel="noreferrer"><Icon n="open" /> GitHub</a></li>
            </ul>
          </section>
          <section className="box"><h3>Credits</h3>{cur.credits.map(([a, b], i) => <p key={i}><b><Txt>{a}</Txt></b><small><Txt>{b}</Txt></small></p>)}</section>
          <section className="box"><h3>Next in queue</h3><button className="mini" onClick={() => go(next.id)}><Cover id={next.id} /><span><b>{next.title}</b><small><Txt>{next.line}</Txt></small></span></button></section>
        </aside>
      )}

      <footer className="bar" aria-label="Player">
        <div className="bar-l"><button className="mini" onClick={() => go(cur.id)}><Cover id={cur.id} /><span><b>{cur.title}</b><small>{at ? NAMES[parts[at - 1]] : <Txt>{cur.sub}</Txt>}</small></span></button><Heart id={cur.id} {...ctx} /></div>
        <div className="bar-c">
          <div className="ctl">
            <button className={shuffle ? "on" : ""} aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)} aria-label="Shuffle projects"><Icon n="shuffle" s={18} /></button>
            <button onClick={() => step(-1)} aria-label="Previous project"><Icon n="prev" /></button>
            <button className="pp" onClick={() => play(now)} aria-label="Open the next part" title="Open the next part"><Icon n="play" s={18} /></button>
            <button onClick={() => step(1)} aria-label="Next project"><Icon n="next" /></button>
            <button onClick={() => seek(0)} aria-label="Back to the overview" title="Back to the overview"><Icon n="repeat" s={18} /></button>
          </div>
          <div className="prog"><span>{at}</span>
            <input id="seek" type="range" min={0} max={parts.length} step={1} value={at} onChange={(e) => seek(+e.target.value)} aria-label="Part of the project"
              aria-valuetext={at ? NAMES[parts[at - 1]] : "Overview"} style={{ "--p": `${(at / parts.length) * 100}%` } as React.CSSProperties} />
            <span>{parts.length}</span></div>
        </div>
        <div className="bar-r">
          <button className={side ? "on" : ""} aria-pressed={side} onClick={() => setSide(!side)} aria-label="Now exploring panel" title="Now exploring"><Icon n="panel" /></button>
          <button onClick={() => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch(() => {}); }} aria-label="Full screen" title="Full screen"><Icon n="full" s={18} /></button>
        </div>
      </footer>

      <nav className="tabs" aria-label="Main">{([["home", "home", "Home"], ["search", "search", "Search"], ["projects", "library", "Projects"], ["profile", "mail", "Contact"]] as const).map(([r, i, l]) =>
        <button key={r} className={route === r ? "on" : ""} onClick={() => go(r)}><Icon n={i} s={24} />{l}</button>)}</nav>
    </div>
  );

  return <>
    {phase !== "app" && <Intro leaving={phase === "leaving"} replay={seen.current} onMore={enter} />}
    {phase !== "intro" && shell}
  </>;
}

const NAMES: Record<Section, string> = { problem: "Problem statement", solution: "Our solution", tech: "How it works", research: "Research" };
export const Eq = () => <i className="eq" aria-label="Playing"><i /><i /><i /></i>;
export function Heart({ id, liked, like }: { id: string } & Pick<Ctx, "liked" | "like">) {
  const on = liked.includes(id);
  return <button className={`heart ${on ? "on" : ""}`} aria-pressed={on} onClick={(e) => { e.stopPropagation(); like(id); }} aria-label={on ? "Remove from Liked Projects" : "Save to Liked Projects"}><Icon n="heart" fill={on} /></button>;
}
