import { useState, type ReactNode } from "react";
import { type Ctx } from "./App";
import { Cover, Icon } from "./ui";

const PINK = "#f59bbb", LILAC = "#b9a3f0", BUTTER = "#f7d774", SKY = "#8fcbec", CORAL = "#f58a7a";
const late = (i: number, step = 0.05) => ({ animationDelay: `${i * step}s` });
const Axes = ({ x, y }: { x: string; y: string }) => <><path className="ax" d="M36 8V176H410" /><text x="223" y="198" textAnchor="middle">{x}</text><text x="-92" y="18" textAnchor="middle" transform="rotate(-90)">{y}</text></>;

const HEIGHTS = [4, 9, 18, 33, 52, 66, 61, 44, 27, 13, 6];
const FRUIT: [string, number, string][] = [["Mango", 92, BUTTER], ["Grapes", 70, LILAC], ["Berries", 58, PINK], ["Apple", 41, CORAL], ["Plum", 26, SKY]];
const MARKS = [[1, 34], [1.5, 42], [2, 38], [2.4, 51], [3, 47], [3.3, 58], [3.8, 54], [4.2, 66], [4.6, 60], [5, 71], [5.5, 68], [6, 79], [6.4, 74], [7, 86], [7.6, 82], [8, 92]];
const BOXES: [string, number[], string][] = [["Class A", [38, 52, 63, 74, 90], PINK], ["Class B", [46, 60, 68, 76, 88], LILAC], ["Class C", [22, 40, 55, 78, 96], SKY]];
const STEPS = [4.2, 5.1, 4.6, 6.8, 6.1, 8.9, 7.7];
const SNACKS: [number, string][] = [[0.27, PINK], [0.24, LILAC], [0.2, BUTTER], [0.17, SKY], [0.12, CORAL]];
const yOf = (v: number) => 176 - v * 1.62;
const arc = (a: number, b: number) => { const p = (t: number) => `${210 + 82 * Math.sin(t * 2 * Math.PI)} ${98 - 82 * Math.cos(t * 2 * Math.PI)}`; return `M210 98L${p(a)}A82 82 0 ${b - a > 0.5 ? 1 : 0} 1 ${p(b)}Z`; };

const CHARTS: { icon: string; name: string; use: string; draw: ReactNode }[] = [
  { icon: "hist", name: "Histogram", use: "Shows how values are spread out, and where most of them sit.",
    draw: <><Axes x="Height" y="People" />{HEIGHTS.map((h, i) => <rect key={i} className="g-up" style={late(i)} x={46 + i * 32} y={176 - h * 2.3} width="30" height={h * 2.3} rx="4" fill={LILAC} />)}</> },
  { icon: "chart", name: "Bar chart", use: "Compares groups. The bars should start at zero, or the difference looks bigger than it really is.",
    draw: <><Axes x="Favourite fruit" y="Votes" />{FRUIT.map(([n, v, c], i) => <g key={n}><rect className="g-up" style={late(i, 0.08)} x={52 + i * 71} y={176 - v * 1.6} width="54" height={v * 1.6} rx="6" fill={c} /><text x={79 + i * 71} y={168 - v * 1.6} textAnchor="middle">{n}</text></g>)}</> },
  { icon: "dots", name: "Scatter plot", use: "Shows if two things move together, like study time and marks.",
    draw: <><Axes x="Hours studied" y="Marks" /><path className="g-draw" pathLength="1" d={`M52 ${yOf(32)}L396 ${yOf(92)}`} stroke="#ffffff66" strokeWidth="2" fill="none" />{MARKS.map(([x, y], i) => <circle key={i} className="g-pop" style={late(i, 0.04)} cx={20 + x * 46} cy={yOf(y)} r="6.500" fill={[PINK, SKY, BUTTER][i % 3]} />)}</> },
  { icon: "box", name: "Box plot", use: "Sums up a whole group in one box: the middle, the usual range and the extremes.",
    draw: <><Axes x="" y="Marks" />{BOXES.map(([n, [a, q1, m, q3, z], c], i) => { const x = 102 + i * 120; return <g key={n} className="g-pop" style={late(i, 0.12)}><path d={`M${x} ${yOf(z)}V${yOf(a)}M${x - 14} ${yOf(z)}h28M${x - 14} ${yOf(a)}h28`} stroke={c} strokeWidth="2.500" /><rect x={x - 32} y={yOf(q3)} width="64" height={yOf(q1) - yOf(q3)} rx="6" fill={c} /><path d={`M${x - 32} ${yOf(m)}h64`} stroke="#262626" strokeWidth="3" /></g>; })}{BOXES.map(([n], i) => <text key={n} x={102 + i * 120} y="194" textAnchor="middle">{n}</text>)}</> },
  { icon: "line", name: "Line chart", use: "Shows how something changes over time.",
    draw: <><Axes x="One week" y="Steps walked" /><path className="g-draw" pathLength="1" d={`M${STEPS.map((v, i) => `${58 + i * 56} ${176 - v * 17}`).join("L")}`} stroke={PINK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />{STEPS.map((v, i) => <circle key={i} className="g-pop" style={late(i, 0.13)} cx={58 + i * 56} cy={176 - v * 17} r="6" fill={BUTTER} />)}</> },
  { icon: "pie", name: "Pie chart", use: "Looks nice, but it’s hard to tell which slice is bigger. A bar chart usually says it better.",
    draw: <>{SNACKS.map(([v, c], i) => { const a = SNACKS.slice(0, i).reduce((n, [x]) => n + x, 0); return <path key={i} className="g-pop" style={{ ...late(i, 0.07), transformBox: "view-box", transformOrigin: "210px 98px" }} d={arc(a, a + v)} fill={c} stroke="#262626" strokeWidth="3" />; })}</> },
];
const LEARNED = ["R", "ggplot2", "Data visualization", "Exploratory data analysis", "Finding patterns", "Choosing the right chart", "Spotting misleading charts", "Explaining data"];

/** The HarvardX course: no problem or solution here, just what it was about and the charts it taught. */
export default function Course(c: Ctx) {
  const [i, set] = useState(0);
  const now = CHARTS[i];
  return <div className="page proj">
    <header className="phead">
      <button className="round" onClick={() => c.back("achievements")} aria-label="Back" title="Back"><Icon n="left" /></button>
      <div><h1 className="sm">Data Science: Visualization</h1><p>HarvardX course</p></div>
    </header>
    <div className="course">
      <figure className="cpic"><Cover id="harvard" /></figure>
      <section className="cabout"><div><h2>What it taught me</h2><p>This course helped me understand how data can be used to find patterns, and how to show those patterns so other people can see them too. I learned that visualization is much more than presenting data in an appealing way.</p></div><strong>95%<small>My score</small></strong></section>
      <section className="ccharts"><h2>Charts I learned</h2><p>Tap one to see what it’s good for</p>
        <div className="cbeads">{CHARTS.map((x, k) => <button key={x.name} className={k === i ? "on" : ""} aria-pressed={k === i} onClick={() => set(k)}><span className={`bead t${k % 5}`}><Icon n={x.icon} s={24} /></span>{x.name}</button>)}</div>
        <div className="cshow"><svg key={i} viewBox="0 0 420 202" role="img" aria-label={`Example ${now.name.toLowerCase()}`}>{now.draw}</svg><div aria-live="polite"><h3>{now.name}</h3><p>{now.use}</p><small>Made-up numbers, just to show the chart.</small></div></div></section>
      <section className="clearn"><h2>What I learned</h2><div className="tags">{LEARNED.map((x) => <i key={x}>{x}</i>)}</div></section>
    </div>
  </div>;
}
