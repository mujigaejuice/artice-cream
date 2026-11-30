import { useId } from "react";

/**
 * 콘·보울 뒤 배경(상점 아이템) 네 장소. 세로(콘, 360×480)와 가로(보울, 600×400)를 한 코드로 그린다 —
 * 같은 장소가 두 화면에서 다르게 보이지 않게.
 *
 * 구도 규칙:
 * - 콘은 가운데 세로 띠(세로 x 110~250)에 서고, 보울은 아래 가운데에 놓인다. 눈에 띄는 것은 가장자리에 둔다.
 * - 보울에서 고른 스쿱이 나오는 오른쪽 가운데(가로 x 420~580, y 90~200)는 조용하게 둔다.
 * - 상점 카드는 장면의 가운데 가로 띠만 보여 준다. 그 띠에도 장소를 알아볼 것이 하나는 들어가게 한다.
 * - 스쿱보다 튀지 않게 채도는 낮추고, 외곽선은 채움보다 진한 같은 계열 색을 쓴다.
 */
export const SCENES = ["night-sky", "pink-parlor", "turkish-stand", "evening-street"] as const;
export type SceneKey = (typeof SCENES)[number];

export function isSceneKey(value: unknown): value is SceneKey {
  return typeof value === "string" && (SCENES as readonly string[]).includes(value);
}

/** top은 0 이하 — 콘이 높이 쌓이면 장면 위로 하늘·벽을 그만큼 더 그린다(땅은 그대로 아래에 붙는다). */
type Frame = { w: number; h: number; wide: boolean; id: string; top: number };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** 오목한 네 갈래 반짝임. */
function sparkle(x: number, y: number, r: number) {
  return `M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`;
}

/** 원(cx, cy, r)에서 오른쪽 위로 비켜 둔 원을 도려낸 초승달. 두 원의 교점을 이어 호 둘로 닫는다. */
function crescent(cx: number, cy: number, r: number) {
  const ox = cx + r * 0.46, oy = cy - r * 0.3, or = r * 0.84;
  const dx = ox - cx, dy = oy - cy, d = Math.hypot(dx, dy);
  const a = (d * d + r * r - or * or) / (2 * d), hh = Math.sqrt(r * r - a * a);
  const mx = cx + (a * dx) / d, my = cy + (a * dy) / d;
  const p1 = [r1(mx + (hh * dy) / d), r1(my - (hh * dx) / d)];
  const p2 = [r1(mx - (hh * dy) / d), r1(my + (hh * dx) / d)];
  return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 1 0 ${p2[0]} ${p2[1]} A ${or} ${or} 0 0 1 ${p1[0]} ${p1[1]} Z`;
}

/** 줄무늬 차양 — 위 막대, 줄무늬 천, 줄마다 반원으로 끝나는 물결 단. */
function Awning({ x0, x1, y, h, stripe, colors, ink, bar }: {
  x0: number; x1: number; y: number; h: number; stripe: number; colors: [string, string]; ink: string; bar: string;
}) {
  const n = Math.ceil((x1 - x0) / stripe);
  return <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + i * stripe, r = stripe / 2;
      return <path key={i} fill={colors[i % 2]}
        d={`M ${x} ${y} H ${x + stripe} V ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h} Z`} />;
    })}
    <path fill="none" stroke={ink} strokeWidth="2.5" strokeLinejoin="round"
      d={`M ${x0} ${y + h}${Array.from({ length: n }, () => ` a ${stripe / 2} ${stripe / 2} 0 0 0 ${stripe} 0`).join("")}`} />
    <rect x={x0 - 6} y={y - 9} width={x1 - x0 + 12} height="12" rx="6" fill={bar} />
  </g>;
}

/* ── 밤하늘 ──────────────────────────────────────────────────────────────── */

/** 별 자리는 장면 비율로 둔다(x는 폭, y는 지평선까지의 높이에 대한 비). */
const STAR_DOTS: Array<[number, number, number]> = [
  [0.05, 0.12, 1.6], [0.16, 0.3, 1.1], [0.26, 0.08, 1.4], [0.33, 0.42, 1], [0.41, 0.2, 1.3],
  [0.52, 0.06, 1.1], [0.58, 0.34, 1], [0.66, 0.16, 1.5], [0.72, 0.5, 1.1], [0.9, 0.62, 1.3],
  [0.08, 0.56, 1.2], [0.22, 0.7, 1], [0.95, 0.36, 1.1], [0.46, 0.6, 0.9], [0.83, 0.08, 1.2],
  [0.12, 0.84, 0.9], [0.62, 0.78, 1], [0.37, 0.88, 0.9],
];
const STAR_SPARKLES: Array<[number, number, number]> = [[0.1, 0.22, 6], [0.92, 0.5, 5], [0.3, 0.6, 4.5], [0.62, 0.1, 4]];

function NightSky({ w, h, wide, id, top }: Frame) {
  const gy = wide ? 270 : 320;
  // 세로에서는 상점 카드(장면 가운데 띠)에도 달이 들어오게 조금 내려 둔다.
  const moon = wide ? [520, 74] : [284, 142];
  const shoot = wide ? { hx: 140, hy: 120, tx: 236, ty: 58 } : { hx: 50, hy: 214, tx: 126, ty: 160 };
  return <>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1B1F45" /><stop offset="1" stopColor="#363C6E" />
      </linearGradient>
      <linearGradient id={`${id}-tail`} gradientUnits="userSpaceOnUse" x1={shoot.tx} y1={shoot.ty} x2={shoot.hx} y2={shoot.hy}>
        <stop offset="0" stopColor="#FFF3D6" stopOpacity="0" /><stop offset="1" stopColor="#FFF3D6" stopOpacity=".9" />
      </linearGradient>
    </defs>
    <rect y={top} width={w} height={h - top} fill={`url(#${id}-sky)`} />
    <g fill="#FFF0CF">
      <circle cx={moon[0]} cy={moon[1]} r="50" opacity=".05" />
      <circle cx={moon[0]} cy={moon[1]} r="36" opacity=".08" />
      <path d={crescent(moon[0], moon[1], 25)} />
    </g>
    <g fill="#FFE9C9">
      {STAR_DOTS.map(([fx, fy, r], i) => <circle key={i} cx={r1(fx * w)} cy={r1(top + fy * (gy - top))} r={r}
        opacity={i % 3 ? ".6" : ".9"} />)}
    </g>
    <g fill="#FFF3D6">{STAR_SPARKLES.map(([fx, fy, r], i) => <path key={i} d={sparkle(r1(fx * w), r1(top + fy * (gy - top)), r)} />)}</g>
    {/* 별똥별 하나 — 머리에서 꼬리로 갈수록 가늘고 흐려진다. */}
    <path fill={`url(#${id}-tail)`} d={(() => {
      const dx = shoot.hx - shoot.tx, dy = shoot.hy - shoot.ty, len = Math.hypot(dx, dy);
      const nx = (-dy / len) * 2, ny = (dx / len) * 2;
      return `M ${shoot.tx} ${shoot.ty} L ${r1(shoot.hx + nx)} ${r1(shoot.hy + ny)} L ${r1(shoot.hx - nx)} ${r1(shoot.hy - ny)} Z`;
    })()} />
    <path d={sparkle(shoot.hx, shoot.hy, 6)} fill="#FFF8E6" />
    <circle cx={shoot.hx} cy={shoot.hy} r="2" fill="#FFFFFF" />
    {/* 언덕 둘과 가장자리의 나무 */}
    <path fill="#2C3263" d={`M 0 ${gy + 6} Q ${w * 0.22} ${gy - 34} ${w * 0.46} ${gy - 4} T ${w} ${gy - 18} V ${h} H 0 Z`} />
    <g fill="#252A57">
      {(wide ? [24, 52, 566] : [22, 46, 334]).map((x, i) => {
        const base = wide ? gy + (i === 2 ? -10 : 6) : gy + (i === 2 ? -6 : 8), t = i === 1 ? 30 : 40;
        return <path key={x} d={`M ${x} ${base - t} L ${x + 12} ${base} H ${x - 12} Z`} />;
      })}
    </g>
    <path fill="#3A4178" d={`M 0 ${gy + 46} Q ${w * 0.3} ${gy + 10} ${w * 0.6} ${gy + 38} T ${w} ${gy + 28} V ${h} H 0 Z`} />
  </>;
}

/* ── 분홍 아이스크림 가게 ────────────────────────────────────────────────── */

const PARLOR = { wall: "#FFE4EB", stripe: "#FFD9E3", pink: "#F293B1", cream: "#FFF5EF", ink: "#D3769A",
  frame: "#FFF8F3", glass: "#FDEEF3", base: "#F6C5D3", floorA: "#FAD3DE", floorB: "#FFF3F1", leaf: "#8DBF98",
  leafInk: "#679A75", pot: "#E58FA9" };
const CUP_COLORS = ["#B9E0EE", "#FFE0A3", "#D9C2EE", "#BFE6CC", "#FFC6D2", "#F9D5B8"];

/** 진열창: 선반 위 작은 아이스크림 컵 셋과 유리 반사광 두 줄. */
function ParlorWindow({ x, y, w, h, cups, seed }: { x: number; y: number; w: number; h: number; cups: boolean; seed: number }) {
  const shelf = y + h * 0.68;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={PARLOR.glass} stroke={PARLOR.ink} strokeWidth="4" />
    {cups && <>
      <path d={`M ${x + 8} ${shelf} H ${x + w - 8}`} stroke={PARLOR.ink} strokeWidth="3" strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((f, i) => {
        const cx = r1(x + w * f), c = CUP_COLORS[(seed + i) % CUP_COLORS.length];
        return <g key={f}>
          <circle cx={cx} cy={shelf - 15} r="9" fill={c} stroke={PARLOR.ink} strokeWidth="2" />
          <path d={`M ${cx - 10} ${shelf - 12} H ${cx + 10} L ${cx + 6} ${shelf - 1} H ${cx - 6} Z`} fill={PARLOR.cream}
            stroke={PARLOR.ink} strokeWidth="2" strokeLinejoin="round" />
        </g>;
      })}
    </>}
    <path d={`M ${x + w * 0.18} ${y + h * 0.36} L ${x + w * 0.42} ${y + 10} M ${x + w * 0.2} ${y + h * 0.56} L ${x + w * 0.58} ${y + 12}`}
      stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity=".7" />
  </g>;
}

/** 동그란 화분 나무. (x, y)는 화분 바닥 가운데. */
function Topiary({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -26 V -50" stroke="#9C6B5A" strokeWidth="3" />
    <circle cx="0" cy="-60" r="17" fill={PARLOR.leaf} stroke={PARLOR.leafInk} strokeWidth="3" />
    <path d="M -7 -66 q 5 -5 11 -3" fill="none" stroke="#B5DABC" strokeWidth="3" strokeLinecap="round" />
    <path d="M -16 -28 H 16 L 12 0 H -12 Z" fill={PARLOR.pot} stroke={PARLOR.ink} strokeWidth="3" strokeLinejoin="round" />
  </g>;
}

function PinkParlor({ w, h, wide, top }: Frame) {
  const floor = wide ? 300 : 364;
  const awnY = wide ? 58 : 82;
  const win = wide ? { y: 128, h: 136, lx: 40, lw: 150, rx: 420, rw: 140 } : { y: 168, h: 136, lx: 22, lw: 92, rx: 246, rw: 92 };
  const tile = 30;
  return <>
    <rect y={top} width={w} height={h - top} fill={PARLOR.wall} />
    {Array.from({ length: Math.ceil(w / 28) }, (_, i) =>
      <rect key={i} x={i * 28} y={top} width="14" height={floor - top} fill={PARLOR.stripe} />)}
    {/* 간판: 차양 위 가운데. 콘 그림 하나. */}
    <g transform={`translate(${w / 2} ${awnY - 36})`}>
      <rect x="-52" y="-20" width="104" height="38" rx="19" fill={PARLOR.cream} stroke={PARLOR.ink} strokeWidth="4" />
      <path d="M -8 -2 H 8 L 0 13 Z" fill="#E9B97E" stroke="#B9835A" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="0" cy="-6" r="8" fill={PARLOR.pink} stroke={PARLOR.ink} strokeWidth="2" />
      <circle cx="-30" cy="0" r="4" fill={PARLOR.pink} /><circle cx="30" cy="0" r="4" fill={PARLOR.pink} />
    </g>
    <Awning x0={0} x1={w} y={awnY} h={wide ? 34 : 38} stripe={wide ? 40 : 36}
      colors={[PARLOR.pink, PARLOR.cream]} ink={PARLOR.ink} bar="#E27A9C" />
    <ParlorWindow x={win.lx} y={win.y} w={win.lw} h={win.h} cups seed={0} />
    <ParlorWindow x={win.rx} y={win.y} w={win.rw} h={win.h} cups={!wide} seed={3} />
    {/* 가운데 문 — 대부분 콘·보울에 가린다. 위쪽 둥근 창만 살짝 보인다. */}
    <path d={`M ${w / 2 - 44} ${floor - 2} V ${win.y + 24} a 44 44 0 0 1 88 0 V ${floor - 2}`} fill="#FBD3DE"
      stroke={PARLOR.ink} strokeWidth="4" />
    <circle cx={w / 2} cy={win.y + 30} r="16" fill={PARLOR.glass} stroke={PARLOR.ink} strokeWidth="3" />
    <rect y={floor - 40} width={w} height="40" fill={PARLOR.base} />
    <path d={`M 0 ${floor - 40} H ${w}`} stroke={PARLOR.ink} strokeWidth="3" />
    {/* 바둑판 바닥 — 아이스크림 가게의 상징 */}
    {Array.from({ length: Math.ceil((h - floor) / tile) }, (_, row) =>
      Array.from({ length: Math.ceil(w / tile) }, (_, col) =>
        <rect key={`${row}-${col}`} x={col * tile} y={floor + row * tile} width={tile} height={tile}
          fill={(row + col) % 2 ? PARLOR.floorA : PARLOR.floorB} />))}
    <Topiary x={wide ? 22 : 24} y={floor + 4} s={wide ? 0.85 : 0.9} />
    {!wide && <Topiary x={336} y={floor + 4} s={0.9} />}
  </>;
}

/* ── 터키 아이스크림 가판대 ──────────────────────────────────────────────── */

const TURKISH = { skyTop: "#FFEBD3", skyBottom: "#FCD5B2", sun: "#FFD39A", city: "#F2C6A6", red: "#D86F63", cream: "#FFF4E4",
  ink: "#A9554D", wood: "#B97957", woodDark: "#8C5541", tile: "#E9B37B", floor: "#E4BE9F", floorLine: "#D3A887",
  lid: "#D9DDE4", lidInk: "#8D95A3" };
const LANTERN = [["#4FA3A5", "#2F7A7C"], ["#D9575F", "#A63A43"], ["#F2B04C", "#C2852B"]] as const;

/** 돔과 첨탑 스카이라인. (x, gy)는 바닥선. */
function Mosque({ x, gy, s = 1, flip = false }: { x: number; gy: number; s?: number; flip?: boolean }) {
  return <g transform={`translate(${x} ${gy}) scale(${flip ? -s : s} ${s})`} fill={TURKISH.city}>
    <rect x="-34" y="-30" width="68" height="30" />
    <path d="M -30 -30 A 30 30 0 0 1 30 -30 Z" />
    <path d="M 0 -60 V -70" stroke={TURKISH.city} strokeWidth="3" />
    <path d="M -50 -14 A 14 14 0 0 1 -22 -14 V 0 H -50 Z" />
    <rect x="44" y="-92" width="8" height="92" />
    <path d="M 42 -92 L 48 -110 L 54 -92 Z" />
    <rect x="41" y="-70" width="14" height="4" />
  </g>;
}

/** 모자이크 등. (x, top)에서 줄이 내려온다. */
function Lantern({ x, top, len, tone }: { x: number; top: number; len: number; tone: number }) {
  const [fill, inkC] = LANTERN[tone % LANTERN.length];
  const y = top + len;
  return <g>
    <path d={`M ${x} ${top} V ${y}`} stroke={TURKISH.woodDark} strokeWidth="2" />
    <circle cx={x} cy={y + 16} r="22" fill="#FFE2A6" opacity=".35" />
    <path d={`M ${x} ${y} L ${x + 12} ${y + 14} L ${x} ${y + 32} L ${x - 12} ${y + 14} Z`} fill={fill} stroke={inkC}
      strokeWidth="2.5" strokeLinejoin="round" />
    <path d={`M ${x} ${y + 8} L ${x + 5} ${y + 14} L ${x} ${y + 21} L ${x - 5} ${y + 14} Z`} fill="#FFE7B0" />
    <path d={`M ${x - 9} ${y + 14} h 2 M ${x + 7} ${y + 14} h 2`} stroke="#FFE7B0" strokeWidth="2" strokeLinecap="round" />
    <path d={`M ${x - 5} ${y - 2} H ${x + 5}`} stroke={inkC} strokeWidth="3" strokeLinecap="round" />
    <path d={`M ${x} ${y + 32} V ${y + 38}`} stroke={inkC} strokeWidth="2" strokeLinecap="round" />
  </g>;
}

/** 아이스크림 통 뚜껑(반구 + 손잡이). (x, y)는 뚜껑 바닥 가운데. */
function Lid({ x, y }: { x: number; y: number }) {
  return <g>
    <path d={`M ${x - 22} ${y} A 22 15 0 0 1 ${x + 22} ${y} Z`} fill={TURKISH.lid} stroke={TURKISH.lidInk} strokeWidth="2.5"
      strokeLinejoin="round" />
    <circle cx={x} cy={y - 17} r="3.5" fill={TURKISH.lid} stroke={TURKISH.lidInk} strokeWidth="2" />
    <path d={`M ${x - 13} ${y - 6} q 4 -6 10 -7`} fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
  </g>;
}

function TurkishStand({ w, h, wide, id, top }: Frame) {
  const gy = wide ? 290 : 336;
  const awnY = wide ? 70 : 108;
  const counterY = wide ? 262 : 322;
  const lids = wide ? [92, 148] : [56, 108, 252, 304];
  return <>
    <defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={TURKISH.skyTop} /><stop offset="1" stopColor={TURKISH.skyBottom} />
    </linearGradient></defs>
    <rect y={top} width={w} height={h - top} fill={`url(#${id}-sky)`} />
    <circle cx={wide ? 520 : 292} cy={wide ? 48 : 70} r="40" fill={TURKISH.sun} opacity=".75" />
    <Mosque x={wide ? 70 : 58} gy={gy} s={wide ? 1 : 0.9} />
    <Mosque x={wide ? 540 : 312} gy={gy} s={wide ? 0.85 : 0.8} flip />
    <rect y={gy} width={w} height={h - gy} fill={TURKISH.floor} />
    {Array.from({ length: Math.ceil(w / 40) }, (_, i) =>
      <path key={i} d={`M ${i * 40} ${gy} V ${h}`} stroke={TURKISH.floorLine} strokeWidth="2" />)}
    <path d={`M 0 ${gy + 34} H ${w} M 0 ${gy + 80} H ${w}`} stroke={TURKISH.floorLine} strokeWidth="2" />
    {/* 기둥과 차양 */}
    <path d={`M 26 ${awnY} V ${counterY + 10} M ${w - 26} ${awnY} V ${counterY + 10}`} stroke={TURKISH.woodDark}
      strokeWidth="8" strokeLinecap="round" />
    <Awning x0={10} x1={w - 10} y={awnY} h={wide ? 36 : 40} stripe={wide ? 36 : 34}
      colors={[TURKISH.red, TURKISH.cream]} ink={TURKISH.ink} bar={TURKISH.woodDark} />
    <Lantern x={wide ? 66 : 62} top={awnY + 40} len={wide ? 22 : 34} tone={0} />
    <Lantern x={wide ? 128 : 298} top={awnY + 40} len={wide ? 44 : 52} tone={1} />
    {wide && <Lantern x={196} top={awnY + 40} len={18} tone={2} />}
    {/* 수레 앞판: 나무에 타일 무늬 띠 */}
    <rect x="18" y={counterY} width={w - 36} height={wide ? 64 : 80} rx="10" fill={TURKISH.wood} stroke={TURKISH.woodDark}
      strokeWidth="4" />
    <path d={`M 18 ${counterY + 18} H ${w - 18}`} stroke={TURKISH.woodDark} strokeWidth="3" />
    {Array.from({ length: Math.floor((w - 60) / 28) }, (_, i) => {
      const x = 40 + i * 28, y = counterY + (wide ? 40 : 46);
      return <path key={i} d={`M ${x} ${y - 9} L ${x + 9} ${y} L ${x} ${y + 9} L ${x - 9} ${y} Z`} fill={TURKISH.tile}
        stroke={TURKISH.woodDark} strokeWidth="2" strokeLinejoin="round" />;
    })}
    {lids.map((x) => <Lid key={x} x={x} y={counterY} />)}
  </>;
}

/* ── 노을빛 길거리 ───────────────────────────────────────────────────────── */

const DUSK = { sky: ["#B7A3D8", "#EBA6BE", "#FFC39B", "#FFE1A8"], sun: "#FFE9B3", cloud: "#FFD7D2",
  bldA: "#9C7AA3", bldB: "#87699A", bldC: "#B48FB0", roof: "#6E5683", window: "#FFD98E", road: "#9E8AA8",
  walk: "#B9A3B8", line: "#EED6C4", lamp: "#5E4E6E" };

/** 건물 한 채와 불 켜진 창. windows는 [열 수, 행 수]. */
function Building({ x, y, w, bottom, fill, windows, roof }: {
  x: number; y: number; w: number; bottom: number; fill: string; windows: [number, number]; roof?: "peak" | "flat";
}) {
  const [cols, rows] = windows;
  const gapX = w / (cols + 1);
  return <g>
    {roof === "peak" && <path d={`M ${x - 4} ${y} L ${x + w / 2} ${y - w * 0.42} L ${x + w + 4} ${y} Z`} fill={DUSK.roof} />}
    {roof === "flat" && <rect x={x - 4} y={y - 8} width={w + 8} height="10" rx="2" fill={DUSK.roof} />}
    <rect x={x} y={y} width={w} height={bottom - y} fill={fill} />
    {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) =>
      <rect key={`${r}-${c}`} x={r1(x + gapX * (c + 1) - 8)} y={y + 22 + r * 46} width="16" height="24" rx="3"
        fill={DUSK.window} opacity={(r + c) % 3 === 1 ? ".55" : "1"} />))}
  </g>;
}

function StreetLamp({ x, base, height, toward }: { x: number; base: number; height: number; toward: 1 | -1 }) {
  const top = base - height, hx = x + toward * 22;
  return <g>
    <circle cx={hx} cy={top + 14} r="20" fill="#FFE7A8" opacity=".4" />
    <path d={`M ${x} ${base} V ${top + 10} Q ${x} ${top} ${x + toward * 10} ${top} H ${hx}`} fill="none"
      stroke={DUSK.lamp} strokeWidth="5" strokeLinecap="round" />
    <path d={`M ${hx - 9} ${top + 4} H ${hx + 9} L ${hx + 6} ${top + 16} H ${hx - 6} Z`} fill="#FFF0C4" stroke={DUSK.lamp}
      strokeWidth="2.5" strokeLinejoin="round" />
  </g>;
}

function EveningStreet({ w, h, wide, id, top }: Frame) {
  const gy = wide ? 290 : 344;
  const sun = wide ? [96, 128] : [70, 156];
  const vx = wide ? 300 : 180;
  return <>
    <defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
      {DUSK.sky.map((c, i) => <stop key={c} offset={[0, 0.38, 0.72, 1][i]} stopColor={c} />)}
    </linearGradient></defs>
    <rect y={top} width={w} height={gy - top} fill={`url(#${id}-sky)`} />
    {/* 해는 왼쪽 건물 뒤로 지는 중 — 아래쪽이 건물에 가린다. */}
    <circle cx={sun[0]} cy={sun[1]} r="62" fill="#FFF1C9" opacity=".28" />
    <circle cx={sun[0]} cy={sun[1]} r="30" fill={DUSK.sun} />
    <g fill={DUSK.cloud} opacity=".85">
      <rect x={wide ? 210 : 200} y={wide ? 62 : 74} width="110" height="10" rx="5" />
      <rect x={wide ? 250 : 236} y={wide ? 80 : 92} width="80" height="8" rx="4" />
      <rect x={wide ? 380 : 14} y={wide ? 40 : 60} width="70" height="8" rx="4" />
    </g>
    <path d={wide ? "M 360 52 q 5 -6 10 0 q 5 -6 10 0 M 384 66 q 4 -5 8 0 q 4 -5 8 0" : "M 268 44 q 5 -6 10 0 q 5 -6 10 0 M 292 58 q 4 -5 8 0 q 4 -5 8 0"}
      fill="none" stroke="#7E6890" strokeWidth="2" strokeLinecap="round" />
    {wide ? <>
      <Building x={0} y={150} w={88} bottom={gy} fill={DUSK.bldA} windows={[2, 3]} roof="peak" />
      <Building x={88} y={196} w={62} bottom={gy} fill={DUSK.bldC} windows={[1, 2]} roof="flat" />
      <Building x={450} y={210} w={60} bottom={gy} fill={DUSK.bldC} windows={[0, 0]} roof="flat" />
      <Building x={510} y={168} w={90} bottom={gy} fill={DUSK.bldB} windows={[0, 0]} roof="peak" />
    </> : <>
      <Building x={0} y={182} w={82} bottom={gy} fill={DUSK.bldA} windows={[2, 3]} roof="peak" />
      <Building x={82} y={232} w={44} bottom={gy} fill={DUSK.bldC} windows={[1, 2]} roof="flat" />
      <Building x={236} y={226} w={44} bottom={gy} fill={DUSK.bldC} windows={[1, 2]} roof="flat" />
      <Building x={280} y={164} w={80} bottom={gy} fill={DUSK.bldB} windows={[2, 3]} roof="peak" />
    </>}
    {/* 인도 위에 원근으로 좁아지는 차도. 소실점은 가운데(콘·보울 뒤). */}
    <rect y={gy} width={w} height={h - gy} fill={DUSK.walk} />
    <path d={`M ${vx - 46} ${gy} H ${vx + 46} L ${wide ? w - 40 : w + 80} ${h} H ${wide ? 40 : -80} Z`} fill={DUSK.road} />
    <path d={`M 0 ${gy} H ${w}`} stroke={DUSK.roof} strokeWidth="3" opacity=".5" />
    {[0, 1, 2].map((i) => {
      const t0 = 0.1 + i * 0.32, t1 = t0 + 0.16, y = (t: number) => gy + (h - gy) * t;
      return <path key={i} d={`M ${vx} ${r1(y(t0))} V ${r1(y(t1))}`} stroke={DUSK.line} strokeWidth={3 + i * 2}
        strokeLinecap="round" />;
    })}
    <StreetLamp x={wide ? 186 : 120} base={gy + 8} height={wide ? 140 : 150} toward={-1} />
    {!wide && <StreetLamp x={240} base={gy + 8} height={150} toward={1} />}
  </>;
}

export function SceneArt({ scene, width, height, extendTop = 0 }: {
  scene: SceneKey; width: number; height: number; extendTop?: number;
}) {
  const id = `ac-scene-${useId().replace(/:/g, "")}`;
  const frame: Frame = { w: width, h: height, wide: width > height, id, top: -Math.max(0, extendTop) };
  switch (scene) {
    case "night-sky": return <NightSky {...frame} />;
    case "pink-parlor": return <PinkParlor {...frame} />;
    case "turkish-stand": return <TurkishStand {...frame} />;
    case "evening-street": return <EveningStreet {...frame} />;
  }
}
