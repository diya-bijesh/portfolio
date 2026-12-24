import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { art } from "./ui";

// Scrapbook pieces, back to front: [picture, centre x, centre y, width, rotation, order of arrival]
type O = [string, number, number, number, number, number];
const WIDE: O[] = [
  ["vinyl-red", 1168, 446, 336, 0, 1], ["s-camera", 262, 352, 336, -7, 0], ["photo", 1288, 548, 184, 8, 4],
  ["s-disco", 262, 124, 124, 0, 5], ["s-star1", 112, 142, 150, -14, 2], ["s-shell", 58, 312, 84, -12, 9], ["s-star1", 452, 218, 84, 16, 11],
  ["earphones", 580, 132, 150, 14, 7], ["s-coin", 742, 112, 92, -8, 10], ["s-heart", 868, 172, 104, 8, 3], ["s-shoot", 982, 82, 138, -6, 12],
  ["s-env", 1118, 178, 162, 11, 4], ["s-star1", 1296, 132, 156, 10, 2], ["s-lily", 1386, 306, 122, 14, 6],
  ["s-stripe", 74, 512, 118, -10, 8], ["s-ticket", 252, 566, 190, -7, 6], ["s-redstar", 424, 580, 106, 14, 9],
  ["s-matcha", 74, 688, 92, -6, 7], ["s-cup", 214, 700, 142, 0, 5], ["s-straw", 368, 716, 118, 8, 10], ["s-berries", 512, 706, 118, -6, 11], ["s-choc", 598, 578, 84, -12, 12],
  ["cherries", 876, 684, 128, -4, 9], ["s-lips", 998, 640, 104, -14, 11], ["s-anemone", 1100, 716, 120, 8, 7], ["s-spiral", 1228, 720, 90, 0, 10],
  ["s-orange", 1410, 476, 88, 0, 12], ["s-mush", 1374, 704, 116, 6, 8], ["s-star1", 662, 742, 58, 20, 13],
];
const TALL: O[] = [
  ["vinyl-red", 322, 520, 190, 0, 1], ["s-camera", 124, 166, 222, -7, 0], ["photo", 322, 636, 112, 8, 4],
  ["s-disco", 44, 62, 70, 0, 5], ["s-star1", 316, 206, 96, 12, 2], ["s-env", 328, 116, 102, 10, 4], ["s-coin", 268, 52, 48, -8, 10], ["s-shoot", 168, 48, 84, -6, 12], ["s-heart", 54, 278, 58, -10, 3],
  ["s-lily", 356, 278, 62, 14, 6], ["s-redstar", 134, 276, 48, 14, 9], ["s-shell", 252, 268, 40, 10, 9],
  ["s-ticket", 78, 524, 128, -7, 6], ["s-berries", 180, 528, 60, -6, 11], ["cherries", 226, 572, 60, -4, 9], ["s-cup", 62, 622, 98, 0, 5], ["s-stripe", 132, 690, 62, -10, 8],
  ["s-lips", 52, 712, 58, -14, 11], ["s-straw", 128, 582, 48, 8, 10], ["s-star1", 232, 730, 46, 20, 13], ["s-mush", 296, 742, 56, 6, 8], ["s-anemone", 178, 752, 56, 8, 7],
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
              <img src={art(n)} alt="" draggable={false} />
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
