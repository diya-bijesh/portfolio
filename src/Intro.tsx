import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { art } from "./ui";

// Scrapbook pieces, back to front: [picture, centre x, centre y, width, rotation, order of arrival]
type O = [string, number, number, number, number, number];
// One small cluster around the middle of the page (720, 405 on wide screens, 195, 390 on phones).
const WIDE: O[] = [
  ["vinyl-red", 934, 430, 204, 0, 1], ["s-camera", 520, 316, 206, -8, 0], ["s-env", 892, 284, 112, 10, 2],
  ["s-star1", 776, 262, 82, 12, 3], ["s-heart", 676, 272, 62, -10, 4], ["s-star1", 486, 452, 66, -16, 5], ["s-star1", 1022, 318, 46, 18, 6],
];
const TALL: O[] = [
  ["vinyl-red", 316, 456, 136, 0, 1], ["s-camera", 104, 288, 158, -8, 0], ["s-env", 310, 290, 84, 10, 2],
  ["s-star1", 238, 254, 60, 12, 3], ["s-heart", 196, 300, 42, -10, 4], ["s-star1", 54, 478, 50, -16, 5], ["s-star1", 356, 354, 32, 18, 6],
];
// Loose letter beads, no thread: [letter, centre x, centre y, rotation]
type B = [string, number, number, number];
const BW: B[] = [["D", 623, 358, -9], ["I", 687, 349, 7], ["Y", 751, 357, -5], ["A", 815, 347, 10],
  ["B", 566, 430, 8], ["I", 628, 422, -8], ["J", 690, 431, 5], ["E", 752, 421, -7], ["S", 814, 430, 9], ["H", 876, 420, -6]];
const BT: B[] = [["D", 121, 366, -9], ["I", 170, 359, 7], ["Y", 219, 366, -5], ["A", 268, 358, 10],
  ["B", 79, 421, 8], ["I", 126, 415, -8], ["J", 173, 422, 5], ["E", 220, 414, -7], ["S", 267, 421, 9], ["H", 314, 413, -6]];

const FIRST = 0.4, STEP = 0.16, OBJ = FIRST + BW.length * STEP + 0.2, MORE = OBJ + 7 * 0.08 + 0.5;

export default function Intro({ leaving, replay, onMore }: { leaving: boolean; replay: boolean; onMore: () => void }) {
  const [v, setV] = useState({ s: 1, tall: false });
  const [skip, setSkip] = useState(replay);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () => {
      const w = innerWidth, h = innerHeight, tall = w / h < 0.85;
      setV({ tall, s: tall ? Math.min(w / 390, h / 780) : Math.min(w / 1040, h / 810) });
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
  const out = (x: number, y: number) => ({ "--ox": `${(x - W / 2) * 2.6}px`, "--oy": `${(y - H / 2) * 2.6}px` });
  const beads = v.tall ? BT : BW;

  return (
    <main className={`intro ${skip ? "skip" : ""} ${leaving ? "leaving" : ""}`} onPointerDown={() => setSkip(true)}>
      <h1 className="sr">Diya Bijesh</h1>
      <div className="stage" ref={stage} style={{ width: W, height: H, margin: `${20 - H / 2}px 0 0 ${-W / 2 - 8}px`, scale: `${v.s}` }}>
        {(v.tall ? TALL : WIDE).map(([n, x, y, w, r, o], i) => (
          <div key={n + i} className={`obj o-${n}`} onPointerDown={grab}
            style={{ left: x, top: y, width: w, "--r": `${r}deg`, "--d": `${OBJ + o * 0.08}s`, "--f": `${4 + (o % 4)}s`, "--fd": `${-o * 0.7}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><div className="fl">
              <img src={art(n)} alt="" draggable={false} />
            </div></div>
          </div>
        ))}
        {beads.map(([c, x, y, r], i) => (
          <div key={i} className="obj bd" onPointerDown={grab} aria-hidden="true"
            style={{ left: x, top: y, width: v.tall ? 50 : 66, "--r": `${r}deg`, "--d": `${FIRST + i * STEP}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><img src={art(`l-${c}`)} alt="" draggable={false} /></div>
          </div>
        ))}
        <button className="more" onClick={onMore} style={{ left: v.tall ? 195 : 720, top: v.tall ? 506 : 526, "--d": `${MORE}s` } as CSSProperties}>
          more <svg width="17" height="16" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.500 1.500 12 1.500 7.500 1.500 4 4 1.500 7 1.500c2 0 4 1.200 5 3.200 1-2 3-3.200 5-3.200 3 0 5.500 2.500 5.500 6C22.500 12 19 15.500 12 21Z" /></svg>
        </button>
      </div>
    </main>
  );
}
