import { useState, type ReactNode } from "react";
import type { Ctx } from "./App";
import { art, Icon } from "./ui";

/** Quiet line drawings, one per area. They sit in the corner of each card and say what the words say. */
const wave = (y: number, h: number, c: number) => `M4 ${y}C${c - 34} ${y} ${c - 20} ${y - h} ${c} ${y - h}S${c + 34} ${y} 156 ${y}`;
const AREAS: { title: string; text: string; art: ReactNode }[] = [
  { title: "Foundations of Data Visualization", text: "Understanding why visualization matters, how visual representations make complex data easier to interpret, and how to communicate information effectively.",
    art: <>{[[10, 62], [22, 30], [31, 71], [44, 47], [52, 20], [60, 64]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}<path d="M74 46h14m-5-5 5 5-5 5" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={102 + i * 12} cy={68 - i * 11} r="2" />)}<path d="M98 72 154 20" /></> },
  { title: "Exploratory Data Analysis", text: "Using visual techniques to explore datasets, identify patterns, recognize trends and uncover relationships before drawing conclusions.",
    art: <>{[[14, 30], [26, 58], [38, 22], [47, 70], [58, 44], [120, 24], [134, 62], [146, 36], [110, 74]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.800" opacity=".5" />)}{[[82, 40], [90, 50], [98, 42], [88, 34], [97, 54]].map(([x, y]) => <circle key={x} className="hi" cx={x} cy={y} r="2.600" />)}<circle cx="91" cy="45" r="22" strokeDasharray="3 4" /></> },
  { title: "Visualizing Data with R and ggplot2", text: "Learning to work with R and ggplot2 to create, customize and organize meaningful data visualizations.",
    art: <>{[0, 1, 2].map((i) => <path key={i} d={`M${34 + i * 4} ${66 - i * 21}l46 -16 46 16 -46 16Z`} opacity={0.5 + i * 0.25} />)}<path className="hi" d="M62 25c10-9 16 5 26-4s12 1 16 1" /></> },
  { title: "Choosing the Right Visualization", text: "Understanding how to select an appropriate visual representation based on the type of data, the question being explored and the message being communicated.",
    art: <><circle className="hi" cx="24" cy="45" r="4" /><path d="M30 45h16M46 45C66 45 62 18 82 18M46 45h36M46 45C66 45 62 72 82 72" /><path d="M96 24V14M104 24v-6M112 24V9M96 49l8-6 7 4 9-9" />{[[97, 76], [104, 70], [111, 73], [118, 66]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.800" />)}</> },
  { title: "Interpreting Patterns and Relationships", text: "Using visualizations to understand distributions, comparisons, trends, variations and relationships within data.",
    art: <><path d={wave(34, 24, 56)} opacity=".5" /><path d={wave(54, 28, 80)} opacity=".75" /><path className="hi" d={wave(74, 30, 104)} /></> },
  { title: "Critical Evaluation of Visualizations", text: "Recognizing misleading visual representations, understanding how design choices can affect interpretation, and learning to present data accurately.",
    art: <><path d="M12 14v60h54" /><path d="M8 62l8-5M8 68l8-5" /><path d="M20 60 34 48 46 34 62 16" strokeDasharray="3 4" /><path d="M94 14v60h54" /><path className="hi" d="M102 50l14-3 12-3 16-4" /></> },
  { title: "Communicating Insights Through Data", text: "Turning analytical findings into clear visual explanations that help others understand the results and make informed decisions.",
    art: <><path d="M8 68 30 60 50 63 72 46 94 49 116 28 140 22" opacity=".6" /><circle className="hi" cx="116" cy="28" r="4" /><path className="hi" d="M116 22V10H84" /><path d="M46 7h30M56 13h20" opacity=".6" /></> },
];

/** The HarvardX course: what it gave me, and the seven areas it covered. Click an area to read it. */
export default function Course(c: Ctx) {
  const [open, set] = useState<number | null>(0);
  const card = (i: number) => { const a = AREAS[i], on = open === i; return (
    <button key={a.title} className={`area ${on ? "on" : ""}`} aria-expanded={on} onClick={() => set(on ? null : i)}>
      <span className="a-no">{String(i + 1).padStart(2, "0")}</span>
      <span className="a-title">{a.title}</span>
      <span className="a-text"><span>{a.text}</span></span>
      <svg className="a-art" viewBox="0 0 160 84" aria-hidden="true">{a.art}</svg>
      <i className="a-sign" aria-hidden="true" />
    </button>); };
  return <div className="page proj course-page">
    <header className="phead">
      <button className="round" onClick={() => c.back("achievements")} aria-label="Back" title="Back"><Icon n="left" /></button>
      <div><h1 className="sm">Data Science: Visualization</h1><p>HarvardX course</p></div>
    </header>
    <div className="c-top">
      <figure className="c-hero"><img src={art("data-study")} alt="Scattered observations with a trend line running through them, and their distributions along the edges" /></figure>
      <section className="c-about">
        <h2>What it taught me</h2>
        <p>This course gave me a strong understanding of how data visualization can be used to identify patterns, uncover insights, and make sense of complex information. I learned how to present data in a clear and meaningful way, making it easier for others to understand and interpret. More importantly, it helped me understand how these insights can be used to support informed, data-driven business decisions.</p>
        <div className="c-score"><strong>95%</strong><span>My score<i><b /></i></span></div>
      </section>
    </div>
    <section className="c-areas">
      <div className="c-h"><h2>What the course covered</h2><p>Select an area to read more</p></div>
      <div className="a-row">{[0, 1, 2, 3].map(card)}</div>
      <div className="a-row">{[4, 5, 6].map(card)}</div>
    </section>
  </div>;
}
