import { hslStr, outlineColor, type Hsl } from "@/lib/color";
import { LINE, du } from "@/lib/cone";

/**
 * 스쿱 토핑(상점 아이템). 콘과 보울이 같은 그림을 쓴다. 드리즐·스프링클은 모든 스쿱에,
 * 나머지는 가장 최근 스쿱에만 그린다(isCoatingTopping).
 *
 * 규칙 두 가지:
 * 1. 토핑은 스쿱 **위에** 놓인다 — 떠 있지 않고, 돔 위에 얹히거나 꽂히거나 흘러내린다.
 * 2. 도안과 같은 방식으로 그린다 — 외곽선은 자기 채움색의 진한 버전(outlineColor),
 *    빛은 왼쪽 위에서 온다.
 *
 * 좌표는 스쿱 좌표(원점 = 돔 중심, y는 아래가 +). DOME은 돔 반지름이다.
 */
export const DOME = du(1);

export type ToppingKey = "sugar-stars" | "rainbow-sprinkles" | "chocolate-drizzle" | "cheese-cubes" | "fresh-strawberry";

const ink = (c: Hsl) => hslStr(outlineColor(c));
const r2 = (v: number) => Math.round(v * 100) / 100;

/** 돔 위 점: 정수리에서 시계방향으로 deg만큼, 반지름 r. */
function onDome(deg: number, r = DOME): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [r2(r * Math.sin(a)), r2(-r * Math.cos(a))];
}

/** 꼭짓점이 위를 향한 오각별. 안쪽 반지름 비율이 클수록 통통하다. */
export function starPath(r: number, inner = 0.52): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    const k = i % 2 ? r * inner : r;
    pts.push(`${r2(k * Math.cos(a))} ${r2(k * Math.sin(a))}`);
  }
  return `M${pts.join("L")}Z`;
}

/* ── 설탕 별 ─────────────────────────────────────────────────────────────── */

const STAR_BUTTER: Hsl = { h: 45, s: 96, l: 72 };
const STAR_PINK: Hsl = { h: 345, s: 90, l: 84 };
const STAR_CREAM: Hsl = { h: 42, s: 90, l: 92 };

/** 정수리에 꽂힌 큰 별 하나 + 돔 위에 흩뿌린 작은 별들. 하이라이트(왼쪽 위)는 비워 둔다. */
const SMALL_STARS: Array<[number, number, number, number, Hsl]> = [
  [-8, -24, 4.6, -12, STAR_PINK],
  [14, -21, 5, 14, STAR_BUTTER],
  [27, -6, 4.2, -20, STAR_CREAM],
  [-27, -1, 4.2, 18, STAR_BUTTER],
  [3, -8, 4, 30, STAR_CREAM],
  [-12, 8, 3.8, -8, STAR_PINK],
  [17, 7, 4, 22, STAR_BUTTER],
];

function SugarStars() {
  const big = 10.5;
  return <g aria-label="설탕 별 토핑" strokeLinejoin="round">
    {SMALL_STARS.map(([x, y, r, rot, c], i) =>
      <path key={i} d={starPath(r, 0.55)} transform={`translate(${x} ${y}) rotate(${rot})`}
        fill={hslStr(c)} stroke={ink(c)} strokeWidth="1.1" />)}
    {/* 아래 두 꼭짓점이 돔 선 안쪽으로 2~3만큼 파고든다 — 꽂혀 있는 별. */}
    <g transform={`translate(1 ${r2(-DOME - big * 0.55)}) rotate(-8)`}>
      <path d={starPath(big, 0.5)} fill={hslStr(STAR_BUTTER)} stroke={ink(STAR_BUTTER)} strokeWidth="1.6" />
      <ellipse cx="-2.6" cy="-2.2" rx="1.9" ry="1.1" transform="rotate(-35 -2.6 -2.2)" fill="#FFF8DC" />
    </g>
  </g>;
}

/* ── 무지개 스프링클 ─────────────────────────────────────────────────────── */

const SPRINKLE_COLORS = ["#F37E9A", "#F7D56E", "#8EC8B0", "#78B7D7", "#B2A0DE", "#F49765"];
/** 위에서 뿌려 돔에 많이, 로브 쪽엔 드물게 붙는다. 왼쪽 위 하이라이트 띠는 피한다. */
const SPRINKLES: Array<[number, number, number]> = [
  [-6, -28, -28], [8, -27, 30], [21, -20, -38], [-3, -17, 62], [11, -13, -20], [26, -7, 40],
  [-30, -3, 30], [-14, -5, -45], [2, -3, 18], [17, 1, -30], [-22, 9, 20], [-7, 11, -35],
  [9, 12, 28], [24, 10, -15],
];

function RainbowSprinkles({ clipId }: { clipId: string }) {
  return <g aria-label="무지개 스프링클" clipPath={`url(#${clipId})`}>
    {SPRINKLES.map(([x, y, rot], i) =>
      <rect key={i} x={x - 4.2} y={y - 1.6} width="8.4" height="3.2" rx="1.6"
        fill={SPRINKLE_COLORS[i % SPRINKLE_COLORS.length]} transform={`rotate(${rot} ${x} ${y})`} />)}
  </g>;
}

/* ── 초코 드리즐 ─────────────────────────────────────────────────────────── */

const CHOCOLATE: Hsl = { h: 16, s: 36, l: 32 };
const CHOCOLATE_GLOSS: Hsl = { h: 18, s: 30, l: 52 };
/** outlineColor 규칙(l-20)대로면 거의 검정이라, 초코만 따뜻한 진갈색으로 둔다. */
const CHOCOLATE_INK: Hsl = { h: 14, s: 34, l: 21 };

/**
 * 정수리를 덮은 초코 소스. 윗변은 돔 호와 같은 원이라 실루엣을 넘지 않고, 스쿱 외곽선 자리를
 * 초코의 진한 선이 그대로 이어 받는다. 아랫변은 물결지고 길이가 다른 방울 넷이 흘러내린다.
 */
function chocolatePath(): string {
  const [lx, ly] = onDome(-60);
  const [rx, ry] = onDome(60);
  return [
    `M ${lx} ${ly} A ${DOME} ${DOME} 0 0 1 ${rx} ${ry}`,
    // 오른쪽 끝 → 방울 A(긴 것)
    "C 27.4 -14.2 24.4 -13.6 23 -11.4",
    "C 22.2 -7 22.6 -2.6 20.6 -0.8 C 19.2 0.4 17.2 -0.4 17.1 -2.6 C 17 -5.6 17.4 -9.4 15.6 -11.8",
    // 방울 B(짧은 것)
    "C 13.8 -14 10.4 -13.8 8.6 -11.8 C 7.8 -9.6 8 -7.2 6.4 -6.2 C 5 -5.4 3.6 -6.4 3.7 -8.2",
    "C 3.8 -10.6 2.4 -12.8 -0.6 -13",
    // 방울 C(가장 긴 것)
    "C -4.4 -13.4 -8 -12.6 -9.4 -10.4 C -10.2 -6.4 -9.6 -0.6 -11.4 2 C -12.8 3.6 -15.2 3 -15.2 0.4",
    "C -15.2 -3.6 -15 -8.6 -17.4 -11.6",
    // 방울 D(작은 것) → 왼쪽 끝
    "C -19.4 -13.8 -21.6 -14.2 -22.8 -12.6 C -23.4 -10.8 -23.2 -9.4 -24.8 -8.8 C -26.2 -8.4 -27 -9.8 -26.8 -11.8",
    `C -26.8 -13.6 ${r2(lx + 0.6)} ${r2(ly + 1.4)} ${lx} ${ly} Z`,
  ].join(" ");
}

function ChocolateDrizzle() {
  const [gx0, gy0] = onDome(-46, DOME - 4.2);
  const [gx1, gy1] = onDome(-22, DOME - 4.2);
  return <g aria-label="초코 드리즐">
    <path d={chocolatePath()} fill={hslStr(CHOCOLATE)} stroke={hslStr(CHOCOLATE_INK)} strokeWidth={LINE}
      strokeLinejoin="round" />
    {/* 윤기 — 돔 하이라이트와 같은 왼쪽 위. 긴 방울에도 한 점. */}
    <path d={`M ${gx0} ${gy0} A ${DOME - 4.2} ${DOME - 4.2} 0 0 1 ${gx1} ${gy1}`} fill="none"
      stroke={hslStr(CHOCOLATE_GLOSS)} strokeWidth="2.6" strokeLinecap="round" />
    <ellipse cx="-12.6" cy="-4" rx=".9" ry="2.2" fill={hslStr(CHOCOLATE_GLOSS)} />
    <ellipse cx="19.6" cy="-6" rx=".8" ry="1.8" fill={hslStr(CHOCOLATE_GLOSS)} />
  </g>;
}

/* ── 치즈 큐브 ───────────────────────────────────────────────────────────── */

const CHEESE_TOP: Hsl = { h: 46, s: 100, l: 88 };
const CHEESE_LEFT: Hsl = { h: 43, s: 92, l: 74 };
const CHEESE_RIGHT: Hsl = { h: 38, s: 80, l: 62 };
const CHEESE_INK = ink({ h: 40, s: 80, l: 60 });

/**
 * 등각 정육면체. 원점은 아래 꼭짓점 — 그 점이 돔 위에 닿는다. 윗면이 가장 밝고
 * 오른쪽 면이 가장 어둡다(빛이 왼쪽 위).
 */
function Cube({ s, x, y, rot, hole }: { s: number; x: number; y: number; rot: number; hole?: boolean }) {
  const a = r2(s * 0.866), b = r2(s * 0.5);
  const top = `M 0 ${-s - 2 * b} L ${a} ${-s - b} L 0 ${-s} L ${-a} ${-s - b} Z`;
  const left = `M ${-a} ${-s - b} L 0 ${-s} L 0 0 L ${-a} ${-b} Z`;
  const right = `M 0 ${-s} L ${a} ${-s - b} L ${a} ${-b} L 0 0 Z`;
  return <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={CHEESE_INK} strokeWidth="1.3"
    strokeLinejoin="round">
    <path d={left} fill={hslStr(CHEESE_LEFT)} />
    <path d={right} fill={hslStr(CHEESE_RIGHT)} />
    <path d={top} fill={hslStr(CHEESE_TOP)} />
    {hole && <ellipse cx={r2(-a * 0.45)} cy={r2(-s * 0.45)} rx={r2(s * 0.13)} ry={r2(s * 0.17)}
      fill={hslStr(CHEESE_RIGHT)} stroke="none" />}
  </g>;
}

/**
 * 정수리에 셋 — 아래 꼭짓점이 돔 안으로 깊이 묻혀 아랫면 모서리가 돔에 닿는다(모서리로 서 있지 않다).
 * 양옆 둘은 돔 기울기만큼 기울어 앉고, 가운데 것이 앞을 덮는다. 닿는 자리에 옅은 그늘.
 */
function CheeseCubes({ clipId, shadow }: { clipId: string; shadow: string }) {
  const cubes = [
    { deg: -34, s: 8.4, rot: -26, hole: false },
    { deg: 33, s: 8, rot: 24, hole: true },
    { deg: 0, s: 9.4, rot: -4, hole: true },
  ].map((c) => {
    const [x, y] = onDome(c.deg, DOME - c.s * 0.62);
    const [sx, sy] = onDome(c.deg, DOME - 1.5);
    return { ...c, x, y, sx, sy };
  });
  return <g aria-label="치즈 큐브">
    <g clipPath={`url(#${clipId})`} fill={shadow} opacity=".35">
      {cubes.map((c, i) => <ellipse key={i} cx={c.sx} cy={c.sy} rx={r2(c.s * 1.15)} ry="2.6"
        transform={`rotate(${c.deg} ${c.sx} ${c.sy})`} />)}
    </g>
    {cubes.map((c, i) => <Cube key={i} s={c.s} x={c.x} y={c.y} rot={c.rot} hole={c.hole} />)}
  </g>;
}

/* ── 생딸기 ──────────────────────────────────────────────────────────────── */

const BERRY: Hsl = { h: 352, s: 82, l: 62 };
const BERRY_GLINT: Hsl = { h: 350, s: 100, l: 86 };
const SEED: Hsl = { h: 46, s: 100, l: 82 };
const LEAF: Hsl = { h: 112, s: 42, l: 56 };

const BERRY_BODY = "M 0 12.5 C -5.6 12 -11 4.8 -11.2 -2.6 C -11.4 -8.6 -6.4 -11.4 0 -10.2"
  + " C 6.4 -11.4 11.4 -8.6 11.2 -2.6 C 11 4.8 5.6 12 0 12.5 Z";
const SEEDS: Array<[number, number, number]> = [
  [-6.2, -5, -14], [0, -5.6, 0], [6.2, -5, 14], [-8, 1, -20], [-3, 0.4, -6], [3, 0.4, 6],
  [8, 1, 20], [-5, 6, -16], [0, 6.2, 0], [5, 6, 16], [-1.8, 10, -6],
];
/** 꼭지 잎 다섯 장 — 가운데 점에서 부채꼴로 펴진다. */
const LEAVES = [-160, -120, -90, -60, -20];

/** 통딸기 한 알. 끝이 돔 정수리에 살짝 꽂히고, 잎이 위를 향한다. 체리와 같은 자리, 조금 더 크다. */
function FreshStrawberry() {
  const leaf = (deg: number) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const tip = [r2(7.6 * c), r2(-9.6 + 7.6 * s)];
    const side = (k: number) => [r2(3.4 * c - k * 2.2 * s), r2(-9.6 + 3.4 * s + k * 2.2 * c)];
    const [l, r] = [side(1), side(-1)];
    return `M 0 -9.6 Q ${l[0]} ${l[1]} ${tip[0]} ${tip[1]} Q ${r[0]} ${r[1]} 0 -9.6 Z`;
  };
  return <g aria-label="딸기 토핑" transform={`translate(1.5 ${r2(-DOME - 6.4)}) rotate(10)`}>
    <path d={BERRY_BODY} fill={hslStr(BERRY)} stroke={ink(BERRY)} strokeWidth="1.7" strokeLinejoin="round" />
    <ellipse cx="-6.2" cy="-1.6" rx="1.8" ry="3.6" transform="rotate(18 -6.2 -1.6)" fill={hslStr(BERRY_GLINT)} />
    {SEEDS.map(([x, y, rot], i) =>
      <ellipse key={i} cx={x} cy={y} rx=".75" ry="1.3" fill={hslStr(SEED)} transform={`rotate(${rot} ${x} ${y})`} />)}
    <g fill={hslStr(LEAF)} stroke={ink(LEAF)} strokeWidth="1.1" strokeLinejoin="round">
      {LEAVES.map((deg) => <path key={deg} d={leaf(deg)} />)}
    </g>
    <path d="M 0 -10 Q 0.6 -14 2.6 -16" fill="none" stroke={ink(LEAF)} strokeWidth="1.8" strokeLinecap="round" />
  </g>;
}

export function ScoopTopping({ kind, clipId, shadow }: { kind: ToppingKey; clipId: string; shadow: string }) {
  switch (kind) {
    case "sugar-stars": return <SugarStars />;
    case "rainbow-sprinkles": return <RainbowSprinkles clipId={clipId} />;
    case "chocolate-drizzle": return <ChocolateDrizzle />;
    case "cheese-cubes": return <CheeseCubes clipId={clipId} shadow={shadow} />;
    case "fresh-strawberry": return <FreshStrawberry />;
  }
}

export function isToppingKey(value: unknown): value is ToppingKey {
  return value === "sugar-stars" || value === "rainbow-sprinkles" || value === "chocolate-drizzle"
    || value === "cheese-cubes" || value === "fresh-strawberry";
}

/**
 * 입히는 토핑 — 콘·보울의 모든 스쿱에 뿌리거나 끼얹는다. 나머지(별·치즈·딸기)는 가장 최근
 * 스쿱 하나에 얹는 토핑이라 그 자리의 체리를 대신한다. 입히는 토핑이면 체리가 그대로 남는다.
 */
export function isCoatingTopping(value: unknown): value is "rainbow-sprinkles" | "chocolate-drizzle" {
  return value === "rainbow-sprinkles" || value === "chocolate-drizzle";
}
