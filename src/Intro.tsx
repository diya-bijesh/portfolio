import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { art } from "./ui";

// Scrapbook pieces, back to front: [picture, centre x, centre y, width, rotation, order of arrival]
type O = [string, number, number, number, number, number];
const WIDE: O[] = [
  ["gingham", 196, 652, 262, -9, 2], ["vinyl-red", 1150, 470, 346, 0, 1], ["envelope-cream", 1118, 176, 214, 12, 3], ["seal", 1196, 250, 84, 14, 9],
  ["earphones", 566, 142, 164, 14, 7], ["disco", 104, 128, 168, 0, 4], ["star-leather", 256, 122, 124, -16, 8],
  ["camera-film", 246, 370, 414, -7, 0], ["photo", 1262, 506, 188, 9, 4], ["cosmos", 1362, 240, 150, 10, 6], ["star-chrome", 1290, 110, 150, 14, 5],
  ["floppy-navy", 156, 634, 168, -13, 5], ["ticket-red", 424, 690, 226, 8, 7], ["blueberries", 322, 578, 104, -8, 10], ["spiral", 1060, 706, 112, 0, 9],
  ["crossword", 1364, 716, 200, 7, 10], ["coffee", 1222, 714, 150, -14, 8], ["cherries", 892, 676, 142, -4, 9],
  ["moon", 740, 132, 92, -10, 10], ["heart-chrome", 884, 170, 104, 13, 11], ["star-chrome", 442, 250, 70, -18, 12], ["star-chrome", 598, 604, 56, 20, 13],
];
const TALL: O[] = [
  ["gingham", 74, 584, 156, -9, 2], ["vinyl-red", 322, 520, 194, 0, 1], ["envelope-cream", 322, 82, 116, 12, 3], ["seal", 354, 130, 44, 14, 9],
  ["disco", 40, 74, 86, 0, 4], ["star-leather", 206, 48, 56, -16, 8], ["moon", 252, 100, 40, -10, 10],
  ["camera-film", 122, 172, 226, -7, 0], ["star-chrome", 306, 214, 100, 14, 5], ["cosmos", 366, 262, 58, 10, 6],
  ["floppy-navy", 60, 566, 104, -13, 5], ["photo", 326, 634, 116, 8, 4], ["ticket-red", 84, 686, 138, 8, 7], ["blueberries", 148, 530, 58, -8, 10],
  ["cherries", 210, 540, 76, -4, 9], ["heart-chrome", 60, 278, 50, -12, 11], ["coffee", 200, 742, 78, -14, 8], ["star-chrome", 262, 494, 34, 20, 13],
];
// Loose letter beads, no thread: [letter, centre x, centre y, rotation]
type B = [string, number, number, number];
const BW: B[] = [["D", 566, 318, -9], ["I", 667, 303, 7], ["Y", 769, 316, -5], ["A", 870, 300, 10],
  ["B", 482, 432, 8], ["I", 580, 420, -8], ["J", 678, 434, 5], ["E", 776, 419, -7], ["S", 874, 432, 9], ["H", 972, 417, -6]];
const BT: B[] = [["D", 87, 350, -9], ["I", 159, 340, 7], ["Y", 231, 350, -5], ["A", 303, 338, 10],
  ["B", 37, 426, 8], ["I", 100, 418, -8], ["J", 163, 428, 5], ["E", 226, 417, -7], ["S", 289, 427, 9], ["H", 352, 416, -6]];

const FIRST = 0.4, STEP = 0.16, OBJ = FIRST + BW.length * STEP + 0.2, MORE = OBJ + 14 * 0.08 + 0.5;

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
  const beads = v.tall ? BT : BW;

  return (
    <main className={`intro ${skip ? "skip" : ""} ${leaving ? "leaving" : ""}`} onPointerDown={() => setSkip(true)}>
      <h1 className="sr">Diya Bijesh</h1>
      <div className="stage" ref={stage} style={{ width: W, height: H, scale: `${v.s}` }}>
        {(v.tall ? TALL : WIDE).map(([n, x, y, w, r, o], i) => (
          <div key={n + i} className={`obj o-${n}`} onPointerDown={grab}
            style={{ left: x, top: y, width: w, "--r": `${r}deg`, "--d": `${OBJ + o * 0.08}s`, "--f": `${4 + (o % 4)}s`, "--fd": `${-o * 0.7}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><div className="fl">
              {n === "gingham" ? <span className="gingham" /> : <img src={art(n)} alt="" draggable={false} />}
              {n === "floppy-navy" && <span className="ink">projects<br />final_final</span>}
              {n === "ticket-red" && <span className="ink">admit one</span>}
              {n === "photo" && <span className="ink">me, soon</span>}
            </div></div>
          </div>
        ))}
        {beads.map(([c, x, y, r], i) => (
          <div key={i} className="obj bd" onPointerDown={grab} aria-hidden="true"
            style={{ left: x, top: y, width: v.tall ? (i < 4 ? 72 : 63) : 104, "--r": `${r}deg`, "--d": `${FIRST + i * STEP}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><img src={art(`l-${c}`)} alt="" draggable={false} /></div>
          </div>
        ))}
        <button className="more" onClick={onMore} style={{ left: v.tall ? 206 : 726, top: v.tall ? 640 : 610, width: v.tall ? 104 : 142, "--d": `${MORE}s` } as CSSProperties}>
          <img src={art("note")} alt="" draggable={false} /><span>MORE <i>♡</i></span>
        </button>
      </div>
    </main>
  );
}
