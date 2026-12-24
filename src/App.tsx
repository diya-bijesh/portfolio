import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Intro from "./Intro";
import { Achievements, Company, Experience, Home, Liked, Profile, Projects, Search, Skills } from "./Pages";
import ProjectPage, { type Section, SECTIONS } from "./Project";
import { albumOf, GITHUB, LIBRARY, PROJECTS, project } from "./data";
import { art, Bead, Cover, COVERS, Icon, Txt } from "./ui";

const ROUTES = ["home", "search", "projects", "experience", "achievements", "skills", "profile", "liked", "ebay", "upsmart", ...PROJECTS.map((p) => p.id)];
const readHash = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : ""; };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const PART = 8; // seconds the player spends on each section
const TOTAL = PART * SECTIONS.length;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export type Ctx = {
  go: (r: string) => void; play: (id: string) => void; isPlaying: (id: string) => boolean;
  liked: string[]; like: (id: string) => void; recent: string[]; tint: (id: string | null) => void;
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
  const [liked, setLiked] = useState(() => load("diya-liked", ["shiftmate"]));
  const [recent, setRecent] = useState(() => load("diya-albums", ["projects", "experience", "skills"]));
  const [tinted, setTint] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [slim, setSlim] = useState(false);
  const [side, setSide] = useState(true);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState("shiftmate");
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [open, setOpen] = useState<Section | null>(null);
  const main = useRef<HTMLElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const f = () => {
      const r = readHash();
      setRoute(r); setOpen(null); setTint(null);
      if (r !== "search") setQuery("");
      setPhase((p) => (r ? "app" : p === "app" ? "intro" : p));
      main.current?.scrollTo(0, 0);
      const a = albumOf(r);
      if (LIBRARY.some((l) => l.id === a)) setRecent((q) => { const n = [a, ...q.filter((x) => x !== a)].slice(0, 6); save("diya-albums", n); return n; });
    };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);

  const go = useCallback((r: string) => { location.hash = r; }, []);
  const enter = () => {
    seen.current = true;
    if (calm()) return go("home");
    setPhase("leaving");
    setRoute("home");
    setTimeout(() => { go("home"); setPhase("app"); }, 1500);
  };

  // ---- player: "playing" a project walks through its four sections ----
  const step = (d: number) => {
    const i = PROJECTS.findIndex((p) => p.id === now);
    let j = (i + d + PROJECTS.length) % PROJECTS.length;
    if (shuffle) while (j === i) j = Math.floor(Math.random() * PROJECTS.length);
    if (project(route)) go(PROJECTS[j].id);
    setNow(PROJECTS[j].id); setT(0);
  };
  useEffect(() => {
    if (!playing) return;
    const k = setInterval(() => setT((x) => x + 0.1), 100);
    return () => clearInterval(k);
  }, [playing]);
  useEffect(() => { if (t >= TOTAL) { if (repeat) setT(0); else step(1); } }, [t]);
  const part = Math.min(SECTIONS.length - 1, Math.floor(t / PART));
  useEffect(() => { if (playing && route === now) morph(() => setOpen(SECTIONS[part])); }, [part, playing, now, route]);

  const play = (id: string) => {
    const pid = project(id) ? id : id === "ebay" || id === "experience" ? "invoice" : id === "insider" ? "insider-threat" : id === "liked" ? liked[0] ?? "shiftmate" : "shiftmate";
    if (pid === now && playing) return setPlaying(false);
    if (pid !== now) setT(0);
    setNow(pid); setPlaying(true); go(pid);
  };
  const seek = (s: number) => { setT(s); if (project(route)) { if (route !== now) go(now); } };
  const like = (id: string) => setLiked((l) => { const n = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; save("diya-liked", n); return n; });
  const ctx: Ctx = { go, play, isPlaying: (id) => playing && now === id, liked, like, recent, tint: setTint };

  const cur = project(now)!;
  const next = PROJECTS[(PROJECTS.findIndex((p) => p.id === now) + 1) % PROJECTS.length];
  const onProject = !!project(route);
  const showSide = side && !onProject;
  const p = project(route);
  const mainTint = COVERS[tinted ?? (route === "home" ? "projects" : route)]?.tint ?? "#333";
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
              onFocus={() => route !== "search" && go("search")} onChange={(e) => setQuery(e.target.value)} />
            {query && <button onClick={() => { setQuery(""); searchBox.current?.focus(); }} aria-label="Clear search"><Icon n="close" s={18} /></button>}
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
              <span><b className={albumOf(now) === l.id && playing ? "g" : ""}>{l.title}</b><small>{l.id === "liked" ? `Playlist • ${liked.length} saved` : l.sub}</small></span>
              {albumOf(now) === l.id && playing && <Eq />}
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
            <button onClick={() => go("profile")}><span className="artist-pic"><img src={art("photo")} alt="" /><b>About the artist</b></span></button>
            <h3>Diya Bijesh</h3>
            <p>B.Tech in Computer Science and Engineering (Data Science) at VIT. Former AI Engineering Intern at eBay.</p>
            <ul className="links">
              <li><Icon n="mail" /> Gmail <Txt>[add address]</Txt></li>
              <li><Icon n="link" /> LinkedIn <Txt>[add link]</Txt></li>
              <li><a href={GITHUB} target="_blank" rel="noreferrer"><Icon n="open" /> GitHub</a></li>
            </ul>
          </section>
          <section className="box"><h3>Credits</h3>{cur.credits.map(([a, b], i) => <p key={i}><b><Txt>{a}</Txt></b><small><Txt>{b}</Txt></small></p>)}</section>
          <section className="box"><h3>Next in queue</h3><button className="mini" onClick={() => go(next.id)}><Cover id={next.id} /><span><b>{next.title}</b><small><Txt>{next.line}</Txt></small></span></button></section>
        </aside>
      )}

      <footer className="bar" aria-label="Player">
        <div className="bar-l"><button className="mini" onClick={() => go(cur.id)}><Cover id={cur.id} /><span><b>{cur.title}</b><small>{playing ? NAMES[part] : <Txt>{cur.sub}</Txt>}</small></span></button><Heart id={cur.id} {...ctx} /></div>
        <div className="bar-c">
          <div className="ctl">
            <button className={shuffle ? "on" : ""} aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)} aria-label="Shuffle projects"><Icon n="shuffle" s={18} /></button>
            <button onClick={() => (t > 3 ? setT(0) : step(-1))} aria-label="Previous project"><Icon n="prev" /></button>
            <button className="pp" onClick={() => (playing ? setPlaying(false) : (setPlaying(true), go(now)))} aria-label={playing ? "Pause tour" : "Play tour"}><Icon n={playing ? "pause" : "play"} s={18} /></button>
            <button onClick={() => step(1)} aria-label="Next project"><Icon n="next" /></button>
            <button className={repeat ? "on" : ""} aria-pressed={repeat} onClick={() => setRepeat(!repeat)} aria-label="Repeat this project"><Icon n="repeat" s={18} /></button>
          </div>
          <div className="prog"><span>{mmss(t)}</span>
            <input id="seek" type="range" min={0} max={TOTAL - 0.1} step={0.1} value={Math.min(t, TOTAL)} onChange={(e) => seek(+e.target.value)} aria-label="Position in the project tour"
              aria-valuetext={NAMES[part]} style={{ "--p": `${(t / TOTAL) * 100}%` } as React.CSSProperties} />
            <span>{mmss(TOTAL)}</span></div>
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

const NAMES = ["Problem statement", "Our solution", "Tech stack", "Research"];
export const Eq = () => <i className="eq" aria-label="Playing"><i /><i /><i /></i>;
export function Heart({ id, liked, like }: { id: string } & Pick<Ctx, "liked" | "like">) {
  const on = liked.includes(id);
  return <button className={`heart ${on ? "on" : ""}`} aria-pressed={on} onClick={(e) => { e.stopPropagation(); like(id); }} aria-label={on ? "Remove from Liked Projects" : "Save to Liked Projects"}><Icon n="heart" fill={on} /></button>;
}
