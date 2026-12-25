import type { CSSProperties, ReactNode } from "react";

const I: Record<string, ReactNode> = {
  home: <path d="M4 11 12 4l8 7v9h-5.500v-6h-5v6H4Z" />,
  search: <><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5.500 5.500" /></>,
  library: <path d="M5 4v16M10 4v16M14.500 5l4.500 15" />,
  heart: <path d="M12 20C6 15.500 3.500 12.500 3.500 9 3.500 6.500 5.500 4.500 8 4.500c1.700 0 3.200 1 4 2.500.8-1.500 2.300-2.500 4-2.500 2.500 0 4.500 2 4.500 4.500 0 3.500-2.500 6.500-8.500 11Z" />,
  left: <path d="m15 5-7 7 7 7" />, right: <path d="m9 5 7 7-7 7" />, close: <path d="m6 6 12 12M18 6 6 18" />,
  open: <path d="M7 17 17 7M9 7h8v8" />, mail: <path d="M3 6h18v12H3zM3 7l9 6.500L21 7" />,
  link: <path d="m10 14 4-4M8.500 11 6 13.500a3.500 3.500 0 0 0 5 5l2-2M15.500 13l2.500-2.500a3.500 3.500 0 0 0-5-5l-2 2" />,
  shuffle: <path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18.500 4.500 21 7l-2.500 2.500M18.500 14.500 21 17l-2.500 2.500" />,
  repeat: <path d="M5 11V7h14M16 4l3 3-3 3M19 13v4H5M8 20l-3-3 3-3" />,
  panel: <path d="M4 5h16v14H4zM14.500 5v14" />, full: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  camera: <><path d="M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4Z" /><circle cx="12" cy="13" r="3.500" /></>,
  truck: <><path d="M2.500 6.500H14V16H2.500zM14 10h4l3.500 3.500V16H14" /><circle cx="7" cy="17.500" r="2" /><circle cx="17.500" cy="17.500" r="2" /></>,
  book: <path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500ZM12 6.500V20" />,
  chat: <path d="M4 5h16v11h-8.500L7 20v-4H4ZM8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01" />,
  offline: <path d="M3 3l18 18M8.500 15.500a5 5 0 0 1 6 -.6M5.500 12a9.500 9.500 0 0 1 4-2.300M2.500 8.500A14 14 0 0 1 6.500 6M13 9.500a9.500 9.500 0 0 1 5.500 2.500M10.500 5.100A14 14 0 0 1 21.500 8.500M12 19h.01" />,
  tools: <><path d="M6 5h12v16H6zM9.500 3h5v4h-5z" /><path d="m9 14 2 2 4-4.500" /></>,
  chart: <path d="M4 4v16h16M8.500 16v-4M13 16V8M17.500 16v-6" />,
  hat: <path d="M7 13a4 4 0 1 1 1.500-7.600 4 4 0 0 1 7 0A4 4 0 1 1 17 13v7H7ZM7 16.500h10" />,
  phone: <path d="M7 3h10v18H7zM10.500 18h3" />, card: <path d="M3 6h18v12H3zM3 10h18M6.500 14.500h4" />,
  robot: <><path d="M5 9h14v10H5zM12 9V5M2.500 13v3M21.500 13v3M9 16h6" /><circle cx="12" cy="4" r="1" /><path d="M9.500 12.500h.01M14.500 12.500h.01" /></>,
  layout: <path d="M4 5h16v14H4zM4 10h16M10 10v9" />, tag: <path d="M4 4h8l8.500 8.500-8 8L4 12ZM8.500 8.500h.01" />,
  file: <path d="M6 3h8l4.500 4.500V21H6zM14 3v5h4.500M9 13h6M9 17h4" />,
  data: <><ellipse cx="12" cy="5.500" rx="7.500" ry="2.800" /><path d="M4.500 5.500v13c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800v-13M4.500 12c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800" /></>,
  pulse: <path d="M3 12h4l3-7 4 14 3-7h4" />, filter: <path d="M4 5h16l-6 7.500V19l-4-2v-4.500Z" />,
  layers: <path d="m12 4-9 4.500 9 4.500 9-4.500ZM3 12.500l9 4.500 9-4.500M3 16.500l9 4.500 9-4.500" />,
  sliders: <><path d="M6 4v5M6 14v6M12 4v9M12 18v2M18 4v2M18 11v9" /><circle cx="6" cy="11.500" r="2.500" /><circle cx="12" cy="15.500" r="2.500" /><circle cx="18" cy="8.500" r="2.500" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6" /></>,
  laptop: <path d="M5 5h14v10H5zM2.500 19h19L19 15H5Z" />,
  digger: <><path d="M3 15.500h10V20H3zM4.500 15.500V10h5l2 5.500M9.500 11.500 15 4l4.500 5.500M19.500 9.500l1.500 4c-1.500 1.500-4 1.500-5 0Z" /></>,
  leaf: <path d="M5 19C3.500 9.500 9.500 4 20 4c0 10.500-5.500 16.500-15 15Zm0 0 8.500-8.500" />,
  clock: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7v5l3 2" /></>,
};
const F: Record<string, string> = {
  play: "M7 4.500v15L19.500 12Z", pause: "M6.500 5h4v14h-4zM13.500 5h4v14h-4z",
  prev: "M6 5h2.500v14H6zM19 5v14l-10-7Z", next: "M15.500 5H18v14h-2.500zM5 5v14l10-7Z",
};
export function Icon({ n, s = 20, fill }: { n: string; s?: number; fill?: boolean }) {
  return F[n] ? <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={F[n]} /></svg>
    : <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>;
}

export const art = (n: string) => `art/${n}.webp`;

/** Text in [brackets] is a gap for Diya to fill. It is shown dimmed so it is never mistaken for a fact. */
export function Txt({ children }: { children: string }) {
  return <>{children.split(/(\[[^\]]+\])/).map((p, i) => (p.startsWith("[") ? <span className="todo" key={i}>{p.slice(1, -1)}</span> : p))}</>;
}

const hash = (s: string) => [...s].reduce((n, c) => n + c.charCodeAt(0), 0);
/** A pastel letter bead. `tone` picks one of five colours, otherwise the letters decide. */
export function Bead({ c, tone, style, className = "" }: { c: string; tone?: number; style?: CSSProperties; className?: string }) {
  return <span className={`bead t${(tone ?? hash(c)) % 5} ${className}`} style={style}><b>{c}</b></span>;
}

// Covers: one realistic object on a flat colour, plus the tint used for page headers.
type C = { bg: string; tint: string; img?: string; w?: number; r?: number; x?: number; y?: number; label?: string; ink?: string; extra?: ReactNode };
const word = (s: string) => <span className="cv-beads">{[...s].map((c, i) => <Bead key={i} c={c} tone={[2, 0, 1, 4, 2, 0][i]} style={{ rotate: `${[-9, 7, -4, 10, -7, 5][i]}deg`, translate: `0 ${[4, -8, 6, -4, 8, -6][i]}%` }} />)}</span>;
export const COVERS: Record<string, C> = {
  liked: { bg: "#7a1020", tint: "#7a1020", img: "heart", w: 62, r: -8 },
  projects: { bg: "#b9a3f0", tint: "#5b4796", img: "floppy", w: 74, r: -8, label: "projects", x: 0, y: 0 },
  experience: { bg: "#f4b8cb", tint: "#8a3d58", img: "ticket", w: 88, r: -12, extra: <span className="cv-ticket">work<br />experience</span> },
  achievements: { bg: "#8f1420", tint: "#7d1621", img: "locket", w: 58, r: 8 },
  skills: { bg: "#3f63c9", tint: "#2c4896", extra: word("SKILLS") },
  profile: { bg: "#e9e4da", tint: "#57534b", img: "me", w: 62, r: -5 },
  shiftmate: { bg: "#f2c230", tint: "#7c6010", img: "digger", w: 80, y: -3, extra: <i className="cv-hazard" /> },
  "insider-threat": { bg: "#8fd8b8", tint: "#1f6a50", img: "laptop", w: 80, y: -4, extra: <i className="cv-check" /> },
  "plant-disease": { bg: "#f9b7d0", tint: "#8a3b60", img: "plant", w: 74, y: -3, extra: <i className="cv-gingham" /> },
  invoice: { bg: "#9fd0ea", tint: "#2f6683", img: "envelope", w: 70, r: 7 },
  ebay: { bg: "#f3efe6", tint: "#6a6558", extra: <span className="cv-type">{[..."eBay"].map((c, i) => <span key={c} style={{ color: ["#e23b3b", "#3a72e0", "#efb21a", "#1ca75a"][i] }}>{c}</span>)}</span> },
  "hub-page": { bg: "#ffb78a", tint: "#8a4a22", img: "webpage", w: 74, r: 4 },
  upsmart: { bg: "#14265c", tint: "#22386e", img: "upsmart-patch", w: 100 },
  forkd: { bg: "#f9bcc6", tint: "#8c3346", img: "lunchbox", w: 80 },
  harvard: { bg: "#4b1420", tint: "#6b1f2d", img: "data-study", w: 142 },
  empty: { bg: "#242424", tint: "#333" },
};
export function Cover({ id, round }: { id: string; round?: boolean }) {
  const c = COVERS[id] ?? COVERS.empty;
  const under = ["shiftmate", "insider-threat", "plant-disease"].includes(id); // floor strips sit behind the object
  const type = c.ink ? "cv-type" : "cv-hand";
  return (
    <span className={`cover ${round ? "round" : ""}`} style={{ background: c.bg, color: c.ink }} aria-hidden="true">
      {under && c.extra}
      {c.img && <img src={art(c.img)} alt="" style={{ width: `${c.w}%`, rotate: `${c.r ?? 0}deg`, translate: `${c.x ?? 0}% ${c.y ?? 0}%` }} />}
      {!under && c.extra}
      {c.label && <span className={type}>{c.label}</span>}
    </span>
  );
}
