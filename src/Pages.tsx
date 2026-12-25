import { Fragment, useRef, useState, type ReactNode } from "react";
import { Eq, Heart, type Ctx } from "./App";
import { CERTIFICATE, EMAIL, GITHUB, LIBRARY, LINKEDIN, RESUME, SKILLS, project, type Skill } from "./data";
import { find } from "./search";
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
    <h1 className="hello">Welcome &lt;3</h1>
    <p className="intro-me">Hey, I’m Diya! This website is a little bit about me, the things I’ve worked on, and my experiences so far. Feel free to have a look around!</p>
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
  const hits = find(k);
  if (!hits.length) return <div className="page plain empty"><h1 className="h">No results for “{q}”</h1><p>Try a project, a skill, a company, or something like hackathon, AI or LinkedIn.</p></div>;
  const [{ item: top, why }, ...rest] = hits;
  return <div className="page plain results"><section><h1 className="h">Top result</h1><div className="topres"><button className="hit" onClick={() => c.go(top.id)} aria-label={top.title} /><Cover id={top.id} round={top.kind === "Artist"} /><h2>{top.title}</h2><p>{project(top.id)?.sub ?? top.sub}</p>{why && <p className="why">Matches <b>{why}</b></p>}{project(top.id) && <PlayBtn id={top.id} {...c} />}</div></section>
    {rest.length > 0 && <section><h2 className="h">More results</h2>{rest.map(({ item: l, why: w }) => <button key={l.id} className="mini" onClick={() => c.go(l.id)}><Cover id={l.id} round={l.kind === "Artist"} /><span><b>{l.title}</b><small>{w ? <>Matches <em className="why">{w}</em></> : l.sub}</small></span></button>)}</section>}</div>;
}

/** Every page has a way back to the one you came from. Opened directly, companies go to Work Experience and the rest to Home. */
export const Head = ({ id, kind, title, back, children }: { id: string; kind: string; title: string; children: ReactNode } & Pick<Ctx, "back">) =>
  <header className="head"><button className="round back" onClick={() => back(id === "ebay" || id === "upsmart" ? "experience" : "home")} aria-label="Back" title="Back"><Icon n="left" /></button><Cover id={id} round={id === "profile"} /><div><small>{kind}</small><h1 className={title.length > 22 ? "xs" : title.length > 11 ? "sm" : ""}>{title}</h1><p>{children}</p></div></header>;

const By = ({ go }: Pick<Ctx, "go">) => <button className="by" onClick={() => go("profile")}><i>D</i><b>Diya Bijesh</b></button>;

function Tracks({ ids, ...c }: Ctx & { ids: string[] }) {
  return <div className="tracks" role="table" aria-label="Projects">
    <div className="tr th" role="row"><span>#</span><span>Title</span><span>Known for</span><span /><span /></div>
    {ids.map((id, i) => { const p = project(id)!; const on = c.isPlaying(id); return (
      <div className={`tr ${on ? "on" : ""}`} role="row" key={id} onDoubleClick={() => c.play(id)}>
        <span className="n">{on ? <Eq /> : <em>{i + 1}</em>}<button onClick={() => c.play(id)} aria-label={`Play ${p.title}`}><Icon n={on ? "pause" : "play"} s={16} /></button></span>
        <span className="ti"><Cover id={id} /><span><button onClick={() => c.go(id)}>{p.title}</button><small><Txt>{p.line}</Txt></small></span></span>
        <span className="kf"><Txt>{p.sub}</Txt></span><Heart id={id} {...c} /><span className="du">3 parts</span>
      </div>); })}
  </div>;
}

export function Projects(c: Ctx) {
  return <div className="page"><Head back={c.back} id="projects" kind="Album" title="Projects"><By {...c} /> • 2 projects</Head>
    <div className="body"><div className="act"><PlayBtn id="projects" big {...c} /></div><Tracks {...c} ids={["shiftmate", "insider-threat"]} /></div></div>;
}
export function Liked(c: Ctx) {
  const ids = c.liked.filter(project);
  return <div className="page"><Head back={c.back} id="liked" kind="Playlist" title="Liked Projects">{ids.length} saved in this browser</Head>
    <div className="body">{ids.length ? <><div className="act"><PlayBtn id="liked" big {...c} /></div><Tracks {...c} ids={ids} /></> : <p className="none">Nothing here yet. Tap the heart on any project to save it.</p>}</div></div>;
}

export function Experience(c: Ctx) {
  return <div className="page"><Head back={c.back} id="experience" kind="Album" title="Work Experience"><By {...c} /> • 2 internships</Head>
    <div className="body">
      <h2 className="h">Featured</h2>
      <div className="feat"><button className="hit" onClick={() => c.go("ebay")} aria-label="Open eBay" /><Cover id="ebay" /><div><h3>eBay</h3><p className="when">AI Engineering Intern • May to June 2026</p><p>Built an invoice extraction agent, and worked on a Hub Page draft automation agent.</p><div className="tags"><i>Glean Enterprise AI</i><i>Python</i><i>Pydantic</i></div></div><PlayBtn id="ebay" big {...c} /></div>
      <h2 className="h">Also on this album</h2>
      <button className="exp" onClick={() => c.go("upsmart")}><Cover id="upsmart" /><span><b>UpSmart Solutions</b><small>Full Stack Developer Intern</small></span><em>May to July 2025</em><Icon n="right" /></button>
    </div></div>;
}

export function Company({ id, ...c }: Ctx & { id: string }) {
  if (id === "ebay") return <div className="page"><Head back={c.back} id="ebay" kind="AI Engineering Intern" title="eBay"><By {...c} /> • May to June 2026</Head>
    <div className="body"><div className="act"><PlayBtn id="invoice" big {...c} /></div>
      <div className="two"><p className="lead">eBay gave me hands-on experience in Glean Enterprise AI, and I worked on two projects there. My main project was an invoice extraction agent, and I also worked on a Hub Page draft automation agent.</p>
        <div><h2 className="h">What I learned</h2><div className="tags">{["Glean Enterprise AI", "AI agents", "Prompt engineering", "LLMs", "Python", "FastAPI", "Pydantic", "XML", "HTML"].map((x) => <i key={x}>{x}</i>)}</div></div></div>
      <Tracks {...c} ids={["invoice", "hub-page"]} />
    </div></div>;
  return <div className="page"><Head back={c.back} id="upsmart" kind="Full Stack Developer Intern" title="UpSmart"><By {...c} /> • May to July 2025</Head>
    <div className="body"><div className="act"><PlayBtn id="forkd" big {...c} /></div>
      <div className="two"><div><p className="lead">This is the internship where I got complete creative freedom. I was involved in everything, from the group discussions to deciding the tech stack and finally building the actual product.</p>
          <p className="lead2">It gave me exposure to React Native and Supabase, and the opportunity to integrate Razorpay into a real app. I also learned how to work with people in different time zones.</p></div>
        <div><h2 className="h">What I learned</h2><div className="tags">{["React Native", "JavaScript", "Supabase", "Razorpay", "REST APIs", "Mobile app development", "Agile stand-ups", "Working across time zones"].map((x) => <i key={x}>{x}</i>)}</div></div></div>
      <Tracks {...c} ids={["forkd"]} />
    </div></div>;
}

/** Add a new award here: `id` is the page it opens, `img` the picture in public/art. */
const AWARDS = [
  { id: "shiftmate", img: "trophy", title: "Runner-up", sub: "Caterpillar Hackathon, 2026", line: "ShiftMate, built by a team of three" },
  { id: "harvard", img: "certificate", title: "HarvardX", sub: "Data Science: Visualization", line: "Scored 95%" },
];
export function Achievements(c: Ctx) {
  return <div className="page"><Head back={c.back} id="achievements" kind="Album" title="Achievements"><By {...c} /></Head>
    <div className="body"><div className="wall">
      {AWARDS.map((a) => <div className="plaque" key={a.id}><button className="hit" onClick={() => c.go(a.id)} aria-label={`Open ${a.title}, ${a.sub}`} /><img src={art(a.img)} alt="" /><div><h2>{a.title}</h2><p>{a.sub}</p><b>{a.line}</b></div><Icon n="right" /></div>)}
    </div></div></div>;
}

function SkillCard({ s, go }: { s: Skill; go: Ctx["go"] }) {
  return <><h2>{s.name}</h2><p>{s.note}</p><h3>Where I used it</h3>
    {s.used.map((id) => { const l = LIBRARY.find((x) => x.id === id)!; return <button key={id} className="mini" onClick={() => go(id)}><Cover id={id} /><span><b>{l.title}</b><small>{l.sub}</small></span></button>; })}
    {s.course && <p>{s.course}</p>}</>;
}
/** Click a bead to see how I used it. On small screens the answer opens right under the bead's row. */
export function Skills(c: Ctx) {
  const [s, set] = useState<Skill>(SKILLS[0][2][0]);
  return <div className="page"><Head back={c.back} id="skills" kind="Playlist" title="Skills"><By {...c} /> • {SKILLS.reduce((n, g) => n + g[2].length, 0)} skills, strung together by what they do</Head>
    <div className="body strings"><div>{SKILLS.map(([g, sub, list]) => <section key={g}><h2 className="h">{g} <small>{sub}</small></h2><div className="string">{list.map((k, i) => <Fragment key={k.name}>
      <button className={k === s ? "on" : ""} aria-pressed={k === s} onClick={() => set(k)}><Bead c={k.code} style={{ rotate: `${[-7, 5, -3, 8][i % 4]}deg` }} />{k.name}</button>
      {k === s && <div className="box s-in"><SkillCard s={k} go={c.go} /></div>}</Fragment>)}</div></section>)}</div>
      <aside className="box" aria-live="polite"><SkillCard s={s} go={c.go} /></aside>
    </div></div>;
}

export function Profile(c: Ctx) {
  const cert = useRef<HTMLDialogElement>(null);
  return <div className="page"><Head back={c.back} id="profile" kind="Artist" title="Diya Bijesh">Student, builder, former AI Engineering Intern at eBay</Head>
    <div className="body prof"><div><h2 className="h">About me</h2><p className="bio">Hey, I’m Diya! I’m someone who loves understanding how technology works and, more importantly, how it can be used to solve real-world problems. I’m curious by nature, always interested in learning something new, and enjoy exploring the little details behind how things work. Outside of tech, you’ll probably find me dancing, discovering new music, or finding inspiration in everyday things.</p>
      <h2 className="h">Education</h2><div className="box edu"><b>B.Tech, Computer Science and Engineering (Data Science)</b><p>VIT, Tamil Nadu • 2023 to 2027</p></div>
      <button className="box edu link" onClick={() => cert.current?.showModal()}><span><b>Data Science: Visualization</b><p>HarvardX • 2025 • Scored 95%</p></span><em>View certificate</em></button></div>
      <div><h2 className="h">Find me</h2><ul className="find-me">
        <li><a href={`mailto:${EMAIL}`}><Icon n="mail" /><span><b>Gmail</b><small>{EMAIL}</small></span></a></li>
        <li><a href={LINKEDIN} target="_blank" rel="noreferrer"><Icon n="link" /><span><b>LinkedIn</b><small>linkedin.com/in/diyarb</small></span></a></li>
        <li><a href={GITHUB} target="_blank" rel="noreferrer"><Icon n="open" /><span><b>GitHub</b><small>diya-bijesh</small></span></a></li>
        <li><a href={RESUME} target="_blank" rel="noreferrer"><Icon n="file" /><span><b>Resume</b><small>Open the PDF</small></span></a></li></ul>
        <button className="pill" onClick={() => c.go("")}>Back to the scrapbook</button></div></div>
    <dialog className="cert" ref={cert} aria-label="HarvardX certificate" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div><header><b>HarvardX certificate</b><a href={CERTIFICATE} target="_blank" rel="noreferrer">Verify on edX</a><button className="round" onClick={() => cert.current?.close()} aria-label="Close"><Icon n="close" /></button></header>
        <img src={art("harvard-certificate")} alt="Verified certificate from HarvardX for Diya R B, Data Science: Visualization, issued July 6, 2025" /></div>
    </dialog></div>;
}
