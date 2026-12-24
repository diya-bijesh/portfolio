import { useState, type ReactNode } from "react";
import { Eq, Heart, type Ctx } from "./App";
import { GITHUB, LIBRARY, SKILLS, project, type Skill } from "./data";
import { art, Bead, Cover, Icon, Txt } from "./ui";

const PlayBtn = ({ id, play, isPlaying, big }: { id: string; big?: boolean } & Ctx) =>
  <button className={`play ${big ? "big" : ""}`} onClick={(e) => { e.stopPropagation(); play(id); }} aria-label={isPlaying(id) ? "Pause" : "Play"}><Icon n={isPlaying(id) ? "pause" : "play"} s={big ? 26 : 22} /></button>;

const Card = ({ id, title, sub, ...c }: { id: string; title: string; sub: string } & Ctx) => (
  <div className="card"><button className="hit" onClick={() => c.go(id)} aria-label={title} />
    <div className="card-art"><Cover id={id} />{!["skills", "achievements"].includes(id) && <PlayBtn id={id} {...c} />}</div><b>{title}</b><p><Txt>{sub}</Txt></p></div>
);
const Row = ({ title, children }: { title: string; children: ReactNode }) =>
  <section className="row"><div className="row-h"><h2>{title}</h2></div><div className="cards">{children}</div></section>;

export function Home(c: Ctx) {
  // shortcuts: most recently opened first
  const ids = LIBRARY.filter((l) => !l.inside).map((l) => l.id);
  const rank = (id: string) => (c.recent.includes(id) ? c.recent.indexOf(id) : 99);
  const quick = [...ids].sort((a, b) => rank(a) - rank(b));
  return <div className="page home">
    <h1 className="hello">Welcome &lt;3 <span>by Diya</span></h1>
    <p className="intro-me">Hi, I’m Diya! I’m a Computer Science student at VIT, specialising in Data Science, and I build AI projects and full-stack apps. Most recently I was an AI Engineering Intern at eBay, and my team’s project ShiftMate was runner-up at the Caterpillar Hackathon.</p>
    <div className="quick">{quick.map((id) => { const l = LIBRARY.find((x) => x.id === id)!; return (
      <div key={id} className="q"><button className="hit" onClick={() => c.go(id)} aria-label={l.title} /><Cover id={id} /><b>{l.title}</b></div>); })}</div>
    <Row title="Made by Diya"><Card {...c} id="projects" title="Projects" sub="Things I built" /><Card {...c} id="experience" title="Experience" sub="Where I interned" /><Card {...c} id="skills" title="Skills" sub="What I build with" /><Card {...c} id="achievements" title="Achievements" sub="Runner-up and counting" /></Row>
    <Row title="Referrals">{[1, 2].map((i) => <div className="ref" key={i}><span className="ref-pic"><img src={art("photo")} alt="" /></span><b><Txt>[Name]</Txt></b><p><Txt>[Role, company]</Txt></p><p><Txt>[A line or two about working with you]</Txt></p></div>)}</Row>
  </div>;
}

export function Search({ q, ...c }: Ctx & { q: string }) {
  const k = q.trim().toLowerCase();
  if (!k) return <div className="page plain"><h1 className="h">Browse all</h1><div className="browse">{([["projects", "Projects"], ["experience", "Experience"], ["skills", "Skills"], ["achievements", "Achievements"], ["profile", "About Diya"], ["liked", "Liked"]] as const).map(([id, t]) =>
    <button key={id} className={`tile t-${id}`} onClick={() => c.go(id)}><b>{t}</b><Cover id={id} /></button>)}</div></div>;
  const hay = (id: string) => { const p = project(id); return p ? [p.title, p.line, ...p.tech].join(" ") : id === "skills" ? SKILLS.flatMap(([, s]) => s.map((x) => x.name)).join(" ") : ""; };
  const hits = LIBRARY.filter((l) => `${l.title} ${l.sub} ${hay(l.id)}`.toLowerCase().includes(k))
    .sort((a, b) => +b.title.toLowerCase().includes(k) - +a.title.toLowerCase().includes(k) || +!!project(b.id) - +!!project(a.id));
  if (!hits.length) return <div className="page plain empty"><h1 className="h">No results for “{q}”</h1><p>Try a project name, a company, or a tool such as FastAPI.</p></div>;
  const [top, ...rest] = hits;
  return <div className="page plain results"><section><h1 className="h">Top result</h1><div className="topres"><button className="hit" onClick={() => c.go(top.id)} aria-label={top.title} /><Cover id={top.id} round={top.kind === "Artist"} /><h2>{top.title}</h2><p>{top.sub}</p>{project(top.id) && <PlayBtn id={top.id} {...c} />}</div></section>
    {rest.length > 0 && <section><h2 className="h">More</h2>{rest.slice(0, 6).map((l) => <button key={l.id} className="mini" onClick={() => c.go(l.id)}><Cover id={l.id} round={l.kind === "Artist"} /><span><b>{l.title}</b><small>{l.sub}</small></span></button>)}</section>}</div>;
}

export const Head = ({ id, kind, title, children }: { id: string; kind: string; title: string; children: ReactNode }) =>
  <header className="head"><Cover id={id} round={id === "profile"} /><div><small>{kind}</small><h1 className={title.length > 22 ? "xs" : title.length > 11 ? "sm" : ""}>{title}</h1><p>{children}</p></div></header>;

const By = ({ go }: Pick<Ctx, "go">) => <button className="by" onClick={() => go("profile")}><i>D</i><b>Diya Bijesh</b></button>;

function Tracks({ ids, ...c }: Ctx & { ids: string[] }) {
  return <div className="tracks" role="table" aria-label="Projects">
    <div className="tr th" role="row"><span>#</span><span>Title</span><span>Known for</span><span /><span title="Tour length"><Icon n="clock" s={16} /></span></div>
    {ids.map((id, i) => { const p = project(id)!; const on = c.isPlaying(id); return (
      <div className={`tr ${on ? "on" : ""}`} role="row" key={id} onDoubleClick={() => c.play(id)}>
        <span className="n">{on ? <Eq /> : <em>{i + 1}</em>}<button onClick={() => c.play(id)} aria-label={`Play ${p.title}`}><Icon n={on ? "pause" : "play"} s={16} /></button></span>
        <span className="ti"><Cover id={id} /><span><button onClick={() => c.go(id)}>{p.title}</button><small><Txt>{p.line}</Txt></small></span></span>
        <span className="kf"><Txt>{p.sub}</Txt></span><Heart id={id} {...c} /><span className="du">0:32</span>
      </div>); })}
  </div>;
}

export function Projects(c: Ctx) {
  return <div className="page"><Head id="projects" kind="Album" title="Projects"><By {...c} /> • 2 projects</Head>
    <div className="body"><div className="act"><PlayBtn id="projects" big {...c} /></div><Tracks {...c} ids={["shiftmate", "insider-threat"]} /></div></div>;
}
export function Liked(c: Ctx) {
  const ids = c.liked.filter(project);
  return <div className="page"><Head id="liked" kind="Playlist" title="Liked Projects">{ids.length} saved in this browser</Head>
    <div className="body">{ids.length ? <><div className="act"><PlayBtn id="liked" big {...c} /></div><Tracks {...c} ids={ids} /></> : <p className="none">Nothing here yet. Tap the heart on any project to save it.</p>}</div></div>;
}

export function Experience(c: Ctx) {
  return <div className="page"><Head id="experience" kind="Album" title="Work Experience"><By {...c} /> • 2 internships</Head>
    <div className="body">
      <h2 className="h">Featured</h2>
      <div className="feat"><button className="hit" onClick={() => c.go("ebay")} aria-label="Open eBay" /><Cover id="ebay" /><div><h3>AI Engineering Intern</h3><p className="when">eBay • May to June 2026</p><p>Built an agent that reads invoices, and the validation layer that checks its work.</p><div className="tags"><i>Agents</i><i>FastAPI</i><i>Pydantic</i></div></div><PlayBtn id="ebay" big {...c} /></div>
      <h2 className="h">Also on this album</h2>
      <button className="exp" onClick={() => c.go("upsmart")}><Cover id="upsmart" /><span><b>UpSmart Solutions</b><small>Full Stack Developer Intern</small></span><em>2025</em><Icon n="right" /></button>
    </div></div>;
}

export function Company({ id, ...c }: Ctx & { id: string }) {
  if (id === "ebay") return <div className="page"><Head id="ebay" kind="AI Engineering Intern" title="eBay"><By {...c} /> • May to June 2026</Head>
    <div className="body"><div className="act"><PlayBtn id="invoice" big {...c} /></div>
      <div className="two"><div><p className="lead">I built an AI agent that reads invoices, pulls out the fields and checks them before they move on.</p><p><Txt>[One line on your team and what you learned]</Txt></p></div>
        <div><h2 className="h">How the work flows</h2><ol className="flow">{["Glean agent", "FastAPI", "LLM extraction", "Pydantic checks", "cXML for SAP Ariba"].map((s) => <li key={s}>{s}</li>)}</ol></div></div>
      <h2 className="h">Featured work</h2>
      <div className="works"><div className="work"><button className="hit" onClick={() => c.go("invoice")} aria-label="Open AI Invoice Extraction Agent" /><Cover id="invoice" /><div><h3>AI Invoice Extraction Agent</h3><p>Turns invoices into structured data a purchasing system can use.</p></div></div>
        <div className="work part"><button className="hit" onClick={() => c.go("invoice")} aria-label="Open Python Validation Layer" /><div><small>Inside this project</small><h3>Python Validation Layer</h3><p>Checks every extracted field against a strict schema, so bad data stops here.</p><div className="tags"><i>Python</i><i>Pydantic</i></div></div></div></div>
    </div></div>;
  return <div className="page"><Head id="upsmart" kind="Full Stack Developer Intern" title="UpSmart"><By {...c} /> • 2025</Head>
    <div className="body"><div className="two"><div><p className="lead"><Txt>[Two sentences: what UpSmart does and what you were responsible for]</Txt></p></div><div><h2 className="h">Tech I used</h2><div className="tags">{["[Frontend]", "[Backend]", "[Database]"].map((x) => <i key={x}><Txt>{x}</Txt></i>)}</div></div></div>
      <h2 className="h">Featured work</h2><div className="works">{["[Project one]", "[Project two]"].map((x) => <div className="work" key={x}><Cover id="empty" /><div><h3><Txt>{x}</Txt></h3><p><Txt>[What it does, and your part in it]</Txt></p></div></div>)}</div></div></div>;
}

export function Achievements(c: Ctx) {
  return <div className="page"><Head id="achievements" kind="Album" title="Achievements"><By {...c} /></Head>
    <div className="body"><div className="wall">
      <div className="plaque"><button className="hit" onClick={() => c.go("shiftmate")} aria-label="Open ShiftMate" /><img src={art("heart")} alt="" /><div><h2>Runner-up</h2><p>Caterpillar Hackathon, 2026</p><b>ShiftMate, built by a team of three</b></div></div>
      {[["[Next award]", "[Event, year]"], ["[Certificate]", "[Issuer, year]"], ["[Publication or talk]", "[Where, year]"]].map(([a, b]) => <div className="slot" key={a}><b><Txt>{a}</Txt></b><p><Txt>{b}</Txt></p></div>)}
    </div></div></div>;
}

export function Skills(c: Ctx) {
  const [s, set] = useState<Skill>(SKILLS[0][1][2]);
  return <div className="page"><Head id="skills" kind="Playlist" title="Skills"><By {...c} /> • strung together by what they do</Head>
    <div className="body strings"><div>{SKILLS.map(([g, list]) => <section key={g}><h2 className="h">{g}</h2><div className="string">{list.map((k, i) =>
      <button key={k.name} className={k === s ? "on" : ""} aria-pressed={k === s} onClick={() => set(k)}><Bead c={k.code} style={{ rotate: `${[-7, 5, -3, 8][i]}deg` }} />{k.name}</button>)}</div></section>)}</div>
      <aside className="box" aria-live="polite"><h2>{s.name}</h2><h3>Where I used it</h3>{s.used.map((id) => <button key={id} className="mini" onClick={() => c.go(id)}><Cover id={id} /><span><b>{project(id)!.title}</b><small><Txt>{project(id)!.sub}</Txt></small></span></button>)}<h3>How I used it</h3><p><Txt>[One or two honest lines]</Txt></p></aside>
    </div></div>;
}

export function Profile(c: Ctx) {
  return <div className="page"><Head id="profile" kind="Artist" title="Diya Bijesh">Student, builder, former AI Engineering Intern at eBay</Head>
    <div className="body prof"><div><h2 className="h">About me</h2><p className="lead"><Txt>[Three or four sentences in your own voice: what you like building, what you’re curious about, and one thing that isn’t on your resume]</Txt></p>
      <h2 className="h">Education</h2><div className="box edu"><b>B.Tech, Computer Science and Engineering (Data Science)</b><p>VIT, Tamil Nadu • 2023 to 2027</p></div>
      <h2 className="h">Resume</h2><div className="box edu"><p><Txt>[Add your latest PDF and it will open from here]</Txt></p></div></div>
      <div><h2 className="h">Find me</h2><ul className="find-me"><li><Icon n="mail" /><span><b>Gmail</b><small><Txt>[add address]</Txt></small></span></li><li><Icon n="link" /><span><b>LinkedIn</b><small><Txt>[add link]</Txt></small></span></li><li><a href={GITHUB} target="_blank" rel="noreferrer"><Icon n="open" /><span><b>GitHub</b><small>diya-bijesh</small></span></a></li></ul>
        <button className="pill" onClick={() => c.go("")}>Back to the scrapbook</button></div></div></div>;
}
