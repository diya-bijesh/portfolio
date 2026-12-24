import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { art, Bead } from "./ui";

// [name, centre x, centre y, width, rotation, order]
type O = [string, number, number, number, number, number];
const WIDE: O[] = [
  ["ribbon", 800, 82, 700, -3, 9], ["hydrangea", 122, 232, 176, -14, 7], ["earphones", 560, 172, 168, 14, 8],
  ["cd", 268, 590, 236, 0, 2], ["camera", 322, 345, 338, -6, 0], ["charm", 512, 420, 38, 9, 8],
  ["envelope", 1112, 208, 222, 13, 3], ["vinyl", 1100, 500, 300, 0, 1], ["photo", 1208, 566, 196, 8, 4],
  ["cosmos", 1346, 262, 168, 7, 6], ["crossword", 1356, 700, 218, 7, 10], ["floppy", 104, 516, 158, -11, 5],
  ["ticket", 486, 672, 230, 9, 7], ["cherries", 912, 668, 150, -4, 9], ["heart", 930, 196, 58, 14, 11], ["butterfly", 82, 716, 104, -16, 11],
];
const TALL: O[] = [
  ["ribbon", 195, 46, 350, -4, 9], ["camera", 108, 150, 196, -8, 0], ["envelope", 312, 160, 132, 12, 3], ["cd", 58, 500, 160, 0, 2],
  ["vinyl", 330, 520, 180, 0, 1], ["photo", 322, 632, 122, 8, 4], ["hydrangea", 66, 262, 96, -10, 7], ["cosmos", 338, 292, 80, 8, 6],
  ["ticket", 92, 644, 142, -9, 7], ["cherries", 214, 510, 74, 6, 9], ["heart", 230, 238, 32, 12, 11],
];
type B = [string, number, number, number];
const BW: B[] = [["D", 568, 334, -10], ["I", 654, 316, 6], ["Y", 740, 326, -4], ["A", 826, 312, 9], ["♥", 910, 330, -12],
  ["B", 556, 436, 8], ["I", 640, 422, -7], ["J", 724, 434, 5], ["E", 808, 420, -9], ["S", 892, 432, 7], ["H", 976, 418, -5]];
const BT: B[] = [["D", 78, 348, -10], ["I", 136, 338, 6], ["Y", 194, 346, -4], ["A", 252, 336, 9], ["♥", 310, 348, -12],
  ["B", 50, 412, 8], ["I", 108, 402, -7], ["J", 166, 412, 5], ["E", 224, 402, -9], ["S", 282, 412, 7], ["H", 340, 402, -5]];

const FIRST = 0.5, STEP = 0.17, OBJ = FIRST + BW.length * STEP + 0.25, MORE = OBJ + 12 * 0.09 + 0.55;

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
  const beads = v.tall ? BT : BW, size = v.tall ? 60 : 84;

  return (
    <main className={`intro ${skip ? "skip" : ""} ${leaving ? "leaving" : ""}`} onPointerDown={() => setSkip(true)}>
      <h1 className="sr">Diya Bijesh</h1>
      <div className="stage" ref={stage} style={{ width: W, height: H, scale: `${v.s}` }}>
        {(v.tall ? TALL : WIDE).map(([n, x, y, w, r, o]) => (
          <div key={n} className={`obj o-${n}`} onPointerDown={grab}
            style={{ left: x, top: y, width: w, "--r": `${r}deg`, "--d": `${OBJ + o * 0.09}s`, "--f": `${4 + (o % 4)}s`, "--fd": `${-o * 0.7}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><div className="fl">
              <img src={art(n)} alt="" draggable={false} />
              {n === "floppy" && <span className="ink">projects<br />final_final</span>}
              {n === "ticket" && <span className="ink">admit one</span>}
              {n === "photo" && <span className="ink">me, soon</span>}
            </div></div>
          </div>
        ))}
        {beads.map(([c, x, y, r], i) => (
          <div key={i} className="obj bd" onPointerDown={grab} aria-hidden="true"
            style={{ left: x, top: y, width: size, "--r": `${r}deg`, "--d": `${FIRST + i * STEP}s`, ...out(x, y) } as CSSProperties}>
            <div className="in"><Bead c={c} /></div>
          </div>
        ))}
        <button className="more" onClick={onMore} style={{ left: v.tall ? 196 : 726, top: v.tall ? 640 : 610, width: v.tall ? 112 : 142, "--d": `${MORE}s` } as CSSProperties}>
          <img src={art("note")} alt="" draggable={false} /><span>MORE <i>♡</i></span>
        </button>
      </div>
    </main>
  );
}
