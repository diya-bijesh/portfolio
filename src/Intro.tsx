import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { art, Bead } from "./ui";

// [name, centre x, centre y, width, rotation, order]
type O = [string, number, number, number, number, number];
const WIDE: O[] = [
  ["gingham", 262, 634, 250, -8, 1], ["hydrangea", 122, 226, 176, -14, 7], ["earphones", 610, 146, 172, 14, 8],
  ["camera", 322, 345, 338, -6, 0], ["envelope", 1112, 208, 222, 13, 3], ["vinyl", 1112, 500, 316, 0, 1], ["photo", 1208, 552, 196, 8, 4],
  ["cosmos", 1346, 262, 168, 7, 6], ["crossword", 1366, 728, 218, 7, 10], ["floppy", 214, 610, 176, -13, 5],
  ["ticket", 470, 680, 226, 9, 7], ["cherries", 912, 668, 150, -4, 9], ["butterfly", 74, 704, 112, -16, 11], ["charm", 88, 442, 40, 12, 10],
  ["pearl", 846, 128, 30, 0, 9], ["flower-pink", 902, 170, 50, 16, 10], ["star-bead", 806, 184, 36, -18, 11],
  ["heart-bead", 600, 590, 38, -16, 11], ["pearl", 1000, 756, 26, 0, 12], ["flower-blue", 1048, 716, 44, 12, 12], ["pearl", 352, 760, 24, 0, 12], ["star-bead", 1268, 92, 34, 14, 12],
];
const TALL: O[] = [
  ["gingham", 76, 566, 150, -9, 1], ["camera", 108, 128, 204, -8, 0], ["envelope", 312, 134, 134, 12, 3],
  ["vinyl", 326, 520, 186, 0, 1], ["photo", 320, 640, 122, 8, 4], ["floppy", 66, 536, 110, -12, 2], ["hydrangea", 62, 250, 96, -10, 7], ["cosmos", 340, 268, 78, 8, 6],
  ["ticket", 88, 662, 142, -9, 7], ["cherries", 200, 520, 78, 6, 9], ["flower-pink", 166, 246, 32, 12, 11], ["pearl", 206, 270, 18, 0, 11], ["star-bead", 244, 238, 26, -14, 12], ["butterfly", 200, 744, 62, 14, 12],
];

// The name is strung on two threads. Each strand hangs in a soft curve: [centre x, top y, half width, sag, beads]
type Strand = { x: number; y: number; w: number; sag: number; beads: [string, number][] };
const letters = (s: string, size: number) => [...s].map((c): [string, number] => [c, size]);
const SW: Strand[] = [
  { x: 764, y: 286, w: 350, sag: 40, beads: [["pearl", 40], ["flower-blue", 60], ...letters("DIYA", 90), ["heart-bead", 62], ["pearl", 40]] },
  { x: 778, y: 396, w: 400, sag: 46, beads: [["star-bead", 54], ...letters("BIJESH", 84), ["flower-pink", 58], ["pearl", 38]] },
];
const ST: Strand[] = [
  { x: 195, y: 318, w: 215, sag: 20, beads: [["pearl", 24], ["flower-blue", 38], ...letters("DIYA", 58), ["heart-bead", 38], ["pearl", 24]] },
  { x: 195, y: 390, w: 215, sag: 22, beads: [["star-bead", 32], ...letters("BIJESH", 50), ["flower-pink", 34]] },
];
const TONE = [0, 1, 3, 2, 4, 0, 2, 1, 3, 0]; // one colour per letter of the name
type Placed = { n: string; x: number; y: number; r: number; size: number; tone: number };
function string(strands: Strand[]): Placed[] {
  const out: Placed[] = [];
  let letter = 0;
  for (const s of strands) {
    let x = s.x - s.beads.reduce((n, b) => n + b[1] - 1, 0) / 2;
    for (const [n, size] of s.beads) {
      const cx = x + size / 2, u = (cx - s.x) / s.w;
      out.push({ n, x: cx, y: s.y + s.sag * (1 - u * u), r: (Math.atan((-2 * s.sag * u) / s.w) * 180) / Math.PI + [-5, 4, -3, 6, -4, 3][out.length % 6], size, tone: n.length === 1 ? TONE[letter++] : 0 });
      x += size - 1;
    }
  }
  return out;
}

const FIRST = 0.5, STEP = 0.12, OBJ = FIRST + 17 * STEP + 0.2, MORE = OBJ + 13 * 0.08 + 0.5;

export default function Intro({ leaving, replay, onMore }: { leaving: boolean; replay: boolean; onMore: () => void }) {
  const [v, setV] = useState({ s: 1, tall: false });
  const [skip, setSkip] = useState(replay);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () => {
      const w = innerWidth, h = innerHeight, tall = w / h < 0.85;
      setV({ tall, s: tall ? Math.min(w / 390, h / 780) : Math.min(w / 1440, h / 810) });
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  // every scrapbook piece can be picked up and moved
  const grab = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, x0 = e.clientX, y0 = e.clientY, dx = +(el.dataset.x ?? 0), dy = +(el.dataset.y ?? 0);
    el.setPointerCapture(e.pointerId);
    el.classList.add("held");
    const move = (m: globalThis.PointerEvent) => {
      const x = dx + (m.clientX - x0) / v.s, y = dy + (m.clientY - y0) / v.s;
      el.dataset.x = `${x}`; el.dataset.y = `${y}`;
      el.style.translate = `${x}px ${y}px`;
    };
    const up = () => { el.classList.remove("held"); el.removeEventListener("pointermove", move); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up, { once: true });
    el.addEventListener("pointercancel", up, { once: true });
  };

  const [W, H] = v.tall ? [390, 780] : [1440, 810];
  const out = (x: number, y: number) => ({ "--ox": `${(x - W / 2) * 1.6}px`, "--oy": `${(y - H / 2) * 1.8}px` });
  const strands = v.tall ? ST : SW, beads = string(strands);

  return (
    <main className={`intro ${skip ? "skip" : ""} ${leaving ? "leaving" : ""}`} onPointerDown={() => setSkip(true)}>
      <h1 className="sr">Diya Bijesh</h1>
      <div className="stage" ref={stage} style={{ width: W, height: H, scale: `${v.s}` }}>
        <svg className="thread" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {strands.map((s, i) => <path key={i} pathLength={1} d={`M${s.x - s.w} ${s.y}Q${s.x} ${s.y + 2 * s.sag} ${s.x + s.w} ${s.y}`} />)}
        </svg>
        {(v.tall ? TALL : WIDE).map(([n, x, y, w, r, o], i) => (
          <div key={n + i} className={`obj o-${n}`} onPointerDown={grab}
            style={{ left: x, top: y, width: w, "--r": `${r}deg`, "--d": `${OBJ + o * 0.08}s`, "--f": `${4 + (o % 4)}s`, "--fd": `${-o * 0.7}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><div className="fl">
              {n === "gingham" ? <span className="gingham" /> : <img src={art(n)} alt="" draggable={false} />}
              {n === "floppy" && <span className="ink">projects<br />final_final</span>}
              {n === "ticket" && <span className="ink">admit one</span>}
              {n === "photo" && <span className="ink">me, soon</span>}
            </div></div>
          </div>
        ))}
        {beads.map((b, i) => (
          <div key={i} className="obj bd" onPointerDown={grab} aria-hidden="true"
            style={{ left: b.x, top: b.y, width: b.size, "--r": `${b.r}deg`, "--d": `${FIRST + i * STEP}s`, ...out(b.x, b.y) } as CSSProperties}>
            <div className="in">{b.n.length === 1 ? <Bead c={b.n} tone={b.tone} /> : <img src={art(b.n)} alt="" draggable={false} />}</div>
          </div>
        ))}
        <button className="more" onClick={onMore} style={{ left: v.tall ? 196 : 726, top: v.tall ? 640 : 610, width: v.tall ? 112 : 142, "--d": `${MORE}s` } as CSSProperties}>
          <img src={art("note")} alt="" draggable={false} /><span>MORE <i>♡</i></span>
        </button>
      </div>
    </main>
  );
}
