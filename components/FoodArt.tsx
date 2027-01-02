import type { ReactNode } from "react";
import { foods, type FoodId } from "@/lib/foods";

/** One unit of each food, drawn from above (drinks from the front) and centred on 0,0. Sizes match `size` in lib/foods.ts. */

const crumbs = (spots: [number, number][], fill: string, r = 2.4) =>
  spots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={fill} />);

const ball = (base: string, dark: string, light: string) => (
  <>
    <circle r="26" fill={dark} />
    <circle cx="-1" cy="-2" r="24" fill={base} />
    {crumbs([[-12, 4], [6, 10], [12, -4], [-4, -14], [2, -2], [-14, -8], [14, 8]], dark, 2.6)}
    <path d="M-15 -11 Q-9 -19 1 -19" stroke={light} strokeWidth="4" strokeLinecap="round" fill="none" />
  </>
);

const almond = (
  <>
    <path d="M-15 0 Q-8 -10 4 -9 Q14 -6 16 0 Q14 6 4 9 Q-8 10 -15 0Z" fill="#a8683a" />
    <path d="M-10 -2 Q0 -7 11 -2 M-10 3 Q0 6 11 2" stroke="#d09a68" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </>
);

const cucumberSlice = (x: number) => (
  <g key={x} transform={`translate(${x} 0)`}>
    <circle r="22" fill="#2f6b35" />
    <circle r="19" fill="#d7ebb5" />
    <circle r="12" fill="#c0dd96" />
    {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx="0" cy="-7.5" rx="1.7" ry="3.4" fill="#f4f8e2" transform={`rotate(${i * 60})`} />)}
  </g>
);

const eggHalf = (x: number, turn: number) => (
  <g transform={`translate(${x} 0) rotate(${turn})`}>
    <path d="M0 -32 C15 -32 24 -10 24 5 C24 21 13 31 0 31 C-13 31 -24 21 -24 5 C-24 -10 -15 -32 0 -32Z" fill="#e5ddca" />
    <path d="M0 -30 C14 -30 21 -10 21 4 C21 18 12 27 0 27 C-12 27 -21 18 -21 4 C-21 -10 -14 -30 0 -30Z" fill="#fffdf6" />
    <circle cy="5" r="13.5" fill="#f2b32c" />
    <path d="M-7 1 Q-4 -4 2 -4" stroke="#fbdc85" strokeWidth="3.4" strokeLinecap="round" fill="none" />
  </g>
);

const bottle = (w: number, h: number) => {
  const r = w / 2, top = -h / 2, neck = w * 0.2, shoulder = top + h * 0.3;
  const outline = `M${-neck} ${top + 16} H${neck} V${top + 26} Q${r} ${top + 34} ${r} ${shoulder} V${h / 2 - 10} Q${r} ${h / 2} ${r - 10} ${h / 2} H${10 - r} Q${-r} ${h / 2} ${-r} ${h / 2 - 10} V${shoulder} Q${-r} ${top + 34} ${-neck} ${top + 26}Z`;
  return (
    <>
      <path d={outline} fill="#cfe8f3" stroke="#7fb4cc" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${4 - r} ${shoulder + 4} H${r - 4} V${h / 2 - 10} Q${r - 4} ${h / 2 - 4} ${r - 10} ${h / 2 - 4} H${10 - r} Q${4 - r} ${h / 2 - 4} ${4 - r} ${h / 2 - 10}Z`} fill="#a5d4e8" />
      <rect x={2 - r} y={h * 0.02} width={w - 4} height={h * 0.24} fill="#fff" />
      <path d={`M0 ${h * 0.05} C${h * 0.06} ${h * 0.12} ${h * 0.055} ${h * 0.22} 0 ${h * 0.22} C${-h * 0.055} ${h * 0.22} ${-h * 0.06} ${h * 0.12} 0 ${h * 0.05}Z`} fill="#3d8fb5" />
      <path d={`M${9 - r} ${shoulder + 12} V${-h * 0.03} M${9 - r} ${h * 0.31} V${h * 0.41}`} stroke="#eef8fc" strokeWidth="4" strokeLinecap="round" />
      <rect x={-neck - 3} y={top} width={neck * 2 + 6} height="17" rx="4" fill="#4d7239" />
    </>
  );
};

const art: Record<FoodId, ReactNode> = {
  ham: (
    <>
      <path d="M-46 8 Q-48 -22 -18 -28 Q20 -34 42 -14 Q52 2 42 18 Q22 32 -12 30 Q-42 28 -46 8Z" fill="#d9788a" />
      <path d="M-42 6 Q-43 -18 -16 -24 Q20 -29 39 -12 Q46 2 38 14 Q20 27 -12 25 Q-38 24 -42 6Z" fill="#f3a7b1" />
      <path d="M-34 10 Q-10 -6 36 -6 M-26 18 Q0 6 34 8 M-28 -8 Q-8 -18 20 -19" stroke="#e48c9b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M-22 -14 Q-12 -20 0 -21" stroke="#fbd0d5" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  eggs: <>{eggHalf(-27, -8)}{eggHalf(27, 8)}</>,
  chickenBalls: ball("#dca256", "#b87a34", "#f2cd8f"),
  beefBalls: ball("#8c5234", "#67381f", "#b98160"),
  chickenNuggets: (
    <>
      <path d="M-32 2 Q-32 -20 -12 -22 Q6 -24 20 -20 Q34 -14 32 4 Q30 22 10 23 Q-6 24 -18 22 Q-32 18 -32 2Z" fill="#b9742a" />
      <path d="M-29 0 Q-29 -17 -12 -19 Q6 -21 19 -17 Q30 -12 29 2 Q27 18 10 19 Q-6 20 -17 18 Q-29 14 -29 0Z" fill="#e3a04a" />
      {crumbs([[-18, 2], [-6, 10], [6, -6], [18, 6], [12, 13], [-10, -8], [20, -7], [-20, 10], [0, 2]], "#c17f33", 2.8)}
      <path d="M-20 -9 Q-14 -14 -4 -15" stroke="#f5cb88" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  pie: (
    <>
      <circle r="47" fill="#b36f27" />
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx="0" cy="-40" r="7.5" fill="#dd9d4a" transform={`rotate(${i * 20})`} />)}
      <circle r="37" fill="#e9b565" />
      <circle r="31" fill="#e2a652" />
      <path d="M0 -15 V15 M-15 0 H15" stroke="#8a4f1c" strokeWidth="5" strokeLinecap="round" />
      <path d="M-22 -13 Q-15 -24 -3 -26" stroke="#f8d79d" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
  droewors: (
    <>
      <path d="M-70 3 Q-36 -9 0 -1 T70 -3" stroke="#3f1f17" strokeWidth="15" strokeLinecap="round" fill="none" />
      <path d="M-69 1 Q-36 -11 0 -3 T69 -5" stroke="#6e3627" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M-58 -4 Q-36 -10 -14 -6 M14 -1 Q34 1 54 -4" stroke="#a7634b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </>
  ),
  strawberries: (
    <>
      <path d="M0 26 C-14 20 -23 2 -21 -9 C-19 -19 -8 -20 0 -17 C8 -20 19 -19 21 -9 C23 2 14 20 0 26Z" fill="#d4303a" />
      <path d="M-15 -8 Q-15 4 -8 13" stroke="#ef6f72" strokeWidth="4" fill="none" strokeLinecap="round" />
      {crumbs([[-5, -6], [6, -5], [13, -2], [0, 4], [9, 7], [-4, 13], [3, 17]], "#f7cf7c", 1.6)}
      <path d="M0 -24 L4 -17 L16 -19 L9 -11 L0 -14 L-9 -11 L-16 -19 L-4 -17Z" fill="#4d8a35" />
    </>
  ),
  blueberries: (
    <>
      <circle r="12" fill="#3a4580" />
      <circle cx="-1" cy="-1" r="10.4" fill="#5363a8" />
      <path d="M0 -5 L1.6 -1.6 L5 0 L1.6 1.6 L0 5 L-1.6 1.6 L-5 0 L-1.6 -1.6Z" fill="#2b3363" />
      <path d="M-7 -4 Q-5 -8 -1 -8.5" stroke="#9aa7da" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  grapes: (
    <>
      <ellipse rx="14" ry="16.5" fill="#57234f" />
      <ellipse cx="-1" cy="-1" rx="12" ry="14.5" fill="#80397a" />
      <path d="M-7 -4 Q-6 -10 0 -11" stroke="#c48abd" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  apple: (
    <>
      <path d="M0 -28 C14 -42 44 -36 44 -4 C44 24 24 46 10 45 C4 45 4 42 0 42 C-4 42 -4 45 -10 45 C-24 46 -44 24 -44 -4 C-44 -36 -14 -42 0 -28Z" fill="#b8262c" />
      <path d="M0 -25 C13 -38 39 -32 39 -4 C39 21 22 40 10 40 C4 40 4 37 0 37 C-4 37 -4 40 -10 40 C-22 40 -39 21 -39 -4 C-39 -32 -13 -38 0 -25Z" fill="#d8403c" />
      <path d="M-29 -6 Q-28 -22 -15 -25" stroke="#f49c8c" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M0 -24 Q-1 -38 5 -47" stroke="#6b4423" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M5 -36 Q16 -50 30 -42 Q20 -30 5 -36Z" fill="#5c9440" />
    </>
  ),
  banana: (
    <>
      <path d="M-80 -24 Q-74 -34 -66 -28 Q-28 10 34 6 Q62 2 74 -14 Q84 -16 82 -4 Q66 30 16 35 Q-52 38 -80 -24Z" fill="#d59c1c" />
      <path d="M-76 -24 Q-72 -30 -66 -25 Q-28 14 34 10 Q62 6 75 -10 Q78 -8 76 -3 Q62 23 16 27 Q-48 30 -76 -24Z" fill="#f6cf45" />
      <path d="M-60 -12 Q-22 20 40 15" stroke="#fbe692" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-82 -22 L-76 -35 L-67 -29 L-74 -20Z M74 -15 L84 -18 L83 -6 L77 -5Z" fill="#6f4d1c" />
    </>
  ),
  carrots: (
    <>
      {[[-2, -18, -5], [3, -6, 4], [-4, 7, -3], [2, 19, 3]].map(([x, y, r]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="-40" y="-6.5" width="80" height="13" rx="4" fill="#cf6413" />
          <rect x="-39" y="-6.5" width="78" height="9" rx="4" fill="#f28a2e" />
          <path d="M-32 -3 H22" stroke="#fbb877" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  cucumber: <>{[22, 0, -22].map(cucumberSlice)}</>,
  cherryTomatoes: (
    <>
      <circle r="20.5" fill="#b5231d" />
      <circle cx="-1" cy="-1" r="18.5" fill="#e04434" />
      <path d="M-13 -5 Q-11 -13 -3 -14.5" stroke="#f79a86" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <path d="M2 -10 L4 -3 L12 -2 L6 2 L8 9 L2 5 L-4 9 L-2 2 L-8 -2 L0 -3Z" fill="#4d8a35" />
    </>
  ),
  riceCracker: (
    <>
      <circle r="38" fill="#cdb382" />
      <circle r="35.5" fill="#f2e6c8" />
      {crumbs([[-20, -14], [-6, -24], [12, -20], [24, -8], [-26, 4], [-10, -6], [6, -6], [18, 8], [-16, 16], [0, 10], [10, 22], [-4, 27], [26, 8], [-24, -4]], "#d9c597", 4)}
      {crumbs([[-14, -18], [4, -15], [20, -2], [-18, 8], [-2, 2], [12, 14], [-10, 24]], "#fff8e6", 3.4)}
    </>
  ),
  wholeGrainCracker: (
    <>
      <rect x="-33" y="-32" width="66" height="66" rx="8" fill="#8f5f2c" />
      <rect x="-33" y="-33" width="66" height="63" rx="8" fill="#c8934f" />
      <rect x="-27" y="-27" width="54" height="51" rx="5" fill="#d6a564" />
      {crumbs([[-16, -16], [0, -16], [16, -16], [-16, -1], [0, -1], [16, -1], [-16, 14], [0, 14], [16, 14]], "#8f5f2c", 2)}
      {[[-9, -9, 30], [8, -7, 110], [-22, 5, 70], [9, 7, 10], [-7, 7, 140], [22, -10, 60], [-21, -21, 20], [20, 20, 130], [7, -23, 0], [-8, 20, 50]].map(([x, y, r]) => <ellipse key={`${x} ${y}`} rx="3.8" ry="1.9" fill={r > 60 ? "#7a4a20" : "#f3dfb4"} transform={`translate(${x} ${y}) rotate(${r})`} />)}
    </>
  ),
  pretzels: (
    <>
      <path d="M0 12 C-22 14 -24 -14 -10 -14 C2 -14 4 6 14 13 M0 12 C22 14 24 -14 10 -14 C-2 -14 -4 6 -14 13" fill="none" stroke="#7a431a" strokeWidth="8" strokeLinecap="round" />
      <path d="M0 11 C-21 13 -23 -14 -10 -14 C2 -14 4 6 13 12 M0 11 C21 13 23 -14 10 -14 C-2 -14 -4 6 -13 12" fill="none" stroke="#b3702f" strokeWidth="5" strokeLinecap="round" />
      {crumbs([[-16, -3], [-7, -14], [8, -14], [17, -3], [-9, 11], [9, 11], [0, 0]], "#fff9ea", 1.5)}
    </>
  ),
  dateBalls: (
    <>
      <circle r="24" fill="#3b2015" />
      <circle cx="-1" cy="-1" r="21.5" fill="#61392a" />
      {[[-10, -6, 20], [4, -12, 80], [11, 2, 140], [-4, 6, 50], [-13, 7, 110], [5, 13, 10]].map(([x, y, r]) => <rect key={`${x}`} x="-4.5" y="-1.5" width="9" height="3" rx="1.5" fill="#f4ecdb" transform={`translate(${x} ${y}) rotate(${r})`} />)}
    </>
  ),
  proteinBrownie: (
    <>
      <rect x="-38" y="-30" width="76" height="61" rx="9" fill="#2f1a12" />
      <rect x="-38" y="-31" width="76" height="54" rx="9" fill="#5a3424" />
      <path d="M-25 -14 L-8 -19 L-12 -9Z M6 -15 L22 -11 L10 -4Z M-22 6 L-8 2 L-14 13Z M8 6 L26 7 L16 15Z" fill="#3c2117" />
      <path d="M-29 -22 H-6" stroke="#8a5a45" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  muffin: (
    <>
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx="0" cy="-35" r="7" fill={i % 2 ? "#e7d8b9" : "#d2bd94"} transform={`rotate(${i * 22.5})`} />)}
      <path d="M0 -36 Q14 -38 22 -29 Q36 -24 35 -8 Q40 6 30 18 Q24 33 8 34 Q-8 39 -20 30 Q-35 24 -35 8 Q-40 -8 -28 -20 Q-18 -35 0 -36Z" fill="#d1943f" />
      <path d="M0 -31 Q12 -33 19 -25 Q31 -20 30 -7 Q34 5 25 15 Q20 28 7 29 Q-7 33 -17 25 Q-30 20 -30 7 Q-34 -7 -24 -17 Q-15 -30 0 -31Z" fill="#e8b25c" />
      {crumbs([[-12, -10], [10, -16], [17, 4], [-16, 9], [1, 3], [7, 18], [-5, 20]], "#4b508c", 4.6)}
      <path d="M-20 -14 Q-14 -23 -5 -25" stroke="#f9dca0" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </>
  ),
  cookie: (
    <>
      <circle r="37" fill="#b17a3a" />
      <circle cx="-1" cy="-1.5" r="34.5" fill="#dba861" />
      <path d="M-18 -12 l9 -4 l4 7 l-8 5Z M8 -20 l8 2 l-1 8 l-8 -1Z M14 6 l9 2 l-4 8 l-8 -3Z M-12 12 l8 -2 l4 8 l-9 2Z M-26 2 l6 -1 l1 6 l-6 1Z M0 -5 l6 1 l-2 6 l-5 -2Z" fill="#4d2a1a" stroke="#4d2a1a" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-25 -14 Q-19 -25 -8 -28" stroke="#f0cd97" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  fruitRoll: (
    <>
      <circle r="24" fill="#9c2347" />
      <circle r="21.5" fill="#d9476b" />
      <path d="M0 0 C4 -5 10 -1 8 5 C5 13 -8 12 -11 3 C-13 -8 -3 -16 7 -14 C15 -12 19 -4 18 4" fill="none" stroke="#8c1d3e" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M-16 -7 Q-12 -15 -5 -17" stroke="#f39ab0" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  almonds: almond,
  walnuts: (
    <>
      <path d="M-15 -3 Q-16 -14 -5 -14 Q0 -17 6 -14 Q17 -13 16 -2 Q18 8 9 12 Q0 17 -8 13 Q-18 8 -15 -3Z" fill="#a3743f" />
      <path d="M0 -14 V13 M-10 -8 Q-4 -5 -9 0 Q-13 4 -6 8 M10 -8 Q4 -4 9 0 Q13 5 6 8" fill="none" stroke="#d9b17c" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  pecans: (
    <>
      <ellipse rx="17" ry="9.5" fill="#7a431f" />
      <path d="M-13 0 H13" stroke="#4d2812" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-10 -4.5 Q0 -7 10 -4.5 M-10 4.5 Q0 7 10 4.5" stroke="#bd7c4b" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  yoghurt: (
    <>
      <circle r="55" fill="#c9c6bd" />
      <circle r="51" fill="#fffefa" />
      <circle r="44" fill="#f8d9de" />
      <path d="M-26 8 C-26 -18 6 -28 22 -12 C34 4 14 24 -3 15 C-15 7 -5 -8 7 -3" fill="none" stroke="#ee9fae" strokeWidth="6" strokeLinecap="round" />
      <path d="M-34 -12 Q-27 -29 -10 -34" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
  cheese: (
    <>
      <rect x="-20" y="-19" width="40" height="40" rx="6" fill="#d9981b" />
      <rect x="-20" y="-20" width="40" height="34" rx="6" fill="#f8cb4b" />
      <circle cx="-8" cy="-7" r="4" fill="#e3ac2c" /><circle cx="8" cy="3" r="5" fill="#e3ac2c" /><circle cx="9" cy="-12" r="2.6" fill="#e3ac2c" />
    </>
  ),
  water250: bottle(54, 162),
  water500: bottle(68, 222),
  fruitJuice: (
    <>
      <path d="M12 -46 V-64 L28 -68" stroke="#4d7239" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-36 -40 L-26 -52 H36 L26 -40Z" fill="#f9d58a" />
      <path d="M26 -40 L36 -52 V58 L26 69Z" fill="#c9741c" />
      <rect x="-36" y="-40" width="62" height="109" rx="3" fill="#ef9a35" />
      <rect x="-36" y="36" width="62" height="20" fill="#fff6e2" />
      <text x="-5" y="51" textAnchor="middle" style={{ font: "700 14px var(--font)", fill: "#7a4210" }}>100%</text>
      <circle cx="-5" cy="-2" r="23" fill="#fff6e2" />
      <circle cx="-5" cy="-2" r="19" fill="#f7b548" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M-5 -2 V-19" stroke="#fff6e2" strokeWidth="2.4" transform={`rotate(${i * 45} -5 -2)`} />)}
    </>
  ),
};

export const FoodArt = ({ id }: { id: FoodId }) => <>{art[id]}</>;

/** A small picture of the food for a button. */
export function FoodIcon({ id }: { id: FoodId }) {
  const [w, h] = foods[id].size;
  const side = Math.max(w, h, 44) + 6;
  return <svg className="foodicon" viewBox={`${-side / 2} ${-side / 2} ${side} ${side}`} aria-hidden="true"><FoodArt id={id} /></svg>;
}
