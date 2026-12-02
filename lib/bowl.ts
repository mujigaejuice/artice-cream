/**
 * 노트북 내 콘의 보울 장면 기하. 순수 함수라 서버·테스트·화면이 같은 값을 낸다.
 *
 * 스쿱은 콘에 올린 순서대로 하나씩 떨어뜨린다. x는 스쿱 id로 정해지는 무작위 값이고,
 * 그 x에서 떨어져 바닥 곡면이나 먼저 놓인 스쿱에 닿은 뒤, 받침이 한쪽뿐이면 굴러 내려가
 * 바닥이나 양쪽 받침에 멈춘다. 움직이는 것은 새 스쿱뿐이라 먼저 놓인 스쿱은 나중 스쿱의
 * 영향을 받지 않는다(크기 단계가 같은 동안).
 *
 * 보울 벽은 테두리 아래에만 있다. 테두리 위에서 바깥으로 굴러 보울 밖으로 떨어질 스쿱은
 * 가운데 쪽으로 당긴 x에서 다시 떨어뜨린다 — 허공의 보이지 않는 벽에 기대 서는 스쿱이 없다.
 *
 * 몸통 아래쪽·다리·받침은 그림일 뿐이다. 스쿱이 닿는 바닥 곡면은 테두리 바로 아래에 있다.
 *
 * 좌표는 viewBox `0 0 600 400` 단위다.
 */
import { R } from "@/lib/cone";

export const BOWL_VB_W = 600;
export const BOWL_VB_H = 400;
export const BOWL_CX = 300;
/** 테두리 타원의 중심 높이. */
export const BOWL_RIM_Y = 240;
export const BOWL_RIM_RX = 190;
export const BOWL_RIM_RY = 18;
/** 테두리에서 몸통 바닥까지. */
export const BOWL_DEPTH = 100;
/** 다리 아래 받침: 가장자리 앞쪽 가운데의 높이와 반폭·반높이. */
export const BOWL_FOOT_Y = 384;
export const BOWL_FOOT_RX = 118;
export const BOWL_FOOT_RY = 9;

/** 스쿱 중심이 움직일 수 있는 안쪽 반폭. 원래 크기에서 맨 아랫줄에 다섯 개가 들어간다. */
export const INNER_RX = 180;
/**
 * 안쪽 바닥은 테두리 앞쪽 호(BOWL_RIM_RY)보다 FLOOR_SINK * scale만큼 더 깊다(가운데).
 * 스쿱 크기에 비례해야 크기 단계와 상관없이 맨 아랫줄이 같은 비율(위쪽 2/3 안팎)만 보인다 —
 * 깊이를 고정하면 작은 스쿱은 보울 앞면 뒤로 통째로 숨는다.
 */
export const FLOOR_SINK = 20;
/**
 * 충돌 모양은 가로 반폭 COLLIDE, 세로 반폭 COLLIDE / SQUASH인 타원이다. 스쿱 실루엣이 납작해서
 * (높이 1.54R) 원으로 두면 위아래로 얹힌 스쿱 사이에 틈이 보인다. 계산은 y에 SQUASH를 곱한
 * 공간에서 하고, 거기서 이 타원은 반지름 COLLIDE인 원이다.
 */
export const COLLIDE = 0.86 * R;
export const SQUASH = 1.2;
/** 꼭대기 스쿱 위에 토핑·체리가 들어갈 몫. */
export const CROWN_CLEARANCE = 1.5 * R;
export const TOP_MARGIN = 12;

/**
 * 더미가 보울에 다 들어가지 않거나 장면 위를 넘으면 이 순서로 스쿱을 줄여 다시 쌓는다.
 * 둥근 더미는 높이 쌓지 못해 일찍 줄어든다. 0.36·0.31은 한 달 80개까지 모두 받쳐진 채 담으려는 몫이다.
 */
export const SCALE_STEPS = [1, 0.85, 0.72, 0.6, 0.5, 0.42, 0.36, 0.31] as const;
/** 굴러떨어질 스쿱을 다시 떨어뜨릴 때 x를 가운데 쪽으로 당기는 비율과 시도 횟수. */
export const REDROP_PULL = 0.6;
export const REDROP_TRIES = 8;

/** 스쿱을 고르면 보울이 비켜나는 양과, 고른 스쿱이 나오는 무대. */
export const BOWL_SHIFT_X = -100;
export const STAGE = { x: 495, y: 150 };
export const STAGE_PANEL = { x: 400, y: 200, w: 190, h: 110 };

export type BowlInput = { id: number; date: string; savedAt?: string | null };
export type BowlPlacement = { id: number; x: number; y: number };
/** crownId: 체리·토핑을 얹는 스쿱 — 가장 최근 스쿱(dropOrder의 마지막). 콘과 같은 규칙이다. */
export type BowlLayout = { scale: number; placements: BowlPlacement[]; crownId: number | null };

/** 떨어뜨리는 순서: 콘에 올린 시각(없으면 맨 앞), 같으면 완료 날짜, 그다음 id. */
export function dropOrder<T extends BowlInput>(scoops: T[]): T[] {
  return [...scoops].sort((a, b) => {
    const sa = a.savedAt ?? "", sb = b.savedAt ?? "";
    if (sa !== sb) return sa < sb ? -1 : 1;
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.id - b.id;
  });
}

/** id만으로 정해지는 [0, 1) 값(mulberry32 한 번). */
export function seededUnit(id: number): number {
  let t = (Math.trunc(id) + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** 크기 단계 scale에서 안쪽 바닥 곡면의 높이(viewBox 단위). 가운데가 가장 깊다. */
export function innerFloorY(x: number, scale: number): number {
  const u = (x - BOWL_CX) / INNER_RX;
  return BOWL_RIM_Y + (BOWL_RIM_RY + FLOOR_SINK * scale) * Math.sqrt(Math.max(0, 1 - u * u));
}

/*
 * 아래 계산은 모두 y에 SQUASH를 곱한 공간의 점이다. 거기서 스쿱은 반지름 c(= COLLIDE * scale)인 원이다.
 */
type Point = { x: number; y: number };
const EPS = 1e-6;
/** 바닥에 놓인 스쿱의 중심 높이(늘린 공간). */
const floorAt = (x: number, c: number) => innerFloorY(x, c / COLLIDE) * SQUASH - c;
/** 테두리 선(늘린 공간). 이보다 아래에서만 보울 벽이 스쿱을 막는다. */
const RIM_LINE = BOWL_RIM_Y * SQUASH;

/**
 * (x, y0)에서 곧장 떨어뜨려 바닥이나 아래 스쿱에 처음 닿는 높이.
 * 출발 높이보다 확실히 아래에서 닿는 스쿱만 센다 — 옆으로 닿아 있는 스쿱은 낙하를 막지 않는다.
 */
function dropFrom(x: number, y0: number, placed: BowlPlacement[], c: number): number {
  let y = floorAt(x, c);
  for (const p of placed) {
    const dx = Math.abs(p.x - x);
    if (dx >= 2 * c) continue;
    const contact = p.y - Math.sqrt((2 * c) ** 2 - dx ** 2);
    if (contact > y0 + EPS) y = Math.min(y, contact);
  }
  return y;
}

const onFloor = (pt: Point, c: number) => pt.y >= floorAt(pt.x, c) - 1e-4;
const overlaps = (pt: Point, q: BowlPlacement, c: number) => Math.hypot(pt.x - q.x, pt.y - q.y) < 2 * c - 1e-4;

/** 바닥 곡면은 가운데가 낮다 — 바닥에 닿은 스쿱은 가운데 쪽으로 미끄러져 다른 스쿱에 닿거나 한가운데에 선다. */
function slideToMiddle(pt: Point, placed: BowlPlacement[], c: number): Point {
  const dir = Math.sign(BOWL_CX - pt.x);
  if (dir === 0) return pt;
  const at = (x: number): Point => ({ x, y: floorAt(x, c) });
  const from = Math.min(pt.x, BOWL_CX) - 2 * c, to = Math.max(pt.x, BOWL_CX) + 2 * c;
  const near = placed.filter(o => o.x > from && o.x < to);
  const blocked = (q: Point) => near.some(o => overlaps(q, o, c));
  const step = 0.5;
  let good = pt.x;
  for (let x = pt.x + dir * step; dir > 0 ? x <= BOWL_CX : x >= BOWL_CX; x += dir * step) {
    if (blocked(at(x))) {
      let a = good, b = x; // 닿는 순간을 이분 탐색으로 좁힌다
      for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (blocked(at(m))) b = m; else a = m; }
      return at(a);
    }
    good = x;
  }
  return blocked(at(BOWL_CX)) ? at(good) : at(BOWL_CX);
}

/**
 * 떨어진 스쿱이 아래 스쿱 하나에만 얹혔으면 그 둘레를 따라 굴러 내려간다.
 * 바닥이나 테두리 아래 벽에 닿거나 양쪽에서 받쳐지면 멈춘다. 움직이는 것은 새 스쿱뿐이라
 * 먼저 놓인 스쿱 자리는 그대로다.
 *
 * strict면 테두리 위에서 lo/hi 밖으로 굴러 나가는 순간 null(보울 밖으로 떨어짐)이다.
 * strict가 아니면 예전처럼 어느 높이에서나 lo/hi가 벽이다 — 마지막 크기의 비상용.
 */
function settle(id: number, x0: number, placed: BowlPlacement[], c: number, lo: number, hi: number,
  strict: boolean): Point | null {
  let pt: Point = { x: x0, y: dropFrom(x0, -Infinity, placed, c) };
  for (let round = 0; round < 400; round++) {
    if (onFloor(pt, c)) return slideToMiddle(pt, placed, c);
    // 적도(같은 높이)에서 옆으로 닿은 스쿱은 받침이 아니다. 1e-3은 적도의 부동소수 잡음 몫.
    const supports = placed.filter(q => q.y > pt.y + 1e-3 && Math.hypot(pt.x - q.x, pt.y - q.y) <= 2 * c + 1e-4);
    if (supports.length === 0) { // 받침 둘레를 굴러 적도에 이른 뒤의 자유 낙하
      const y = dropFrom(pt.x, pt.y, placed, c);
      if (y <= pt.y + EPS) return pt;
      pt = { x: pt.x, y };
      continue;
    }
    const left = supports.some(q => q.x < pt.x - EPS), right = supports.some(q => q.x > pt.x + EPS);
    if (left && right) return pt;
    const dir = left ? 1 : right ? -1 : seededUnit(id * 31 + 7) < 0.5 ? -1 : 1;
    // 다른 받침을 파고들지 않는 받침을 축으로 고른다.
    let next: Point | null = null;
    for (const pivot of supports) {
      const rolled = roll(pt, pivot, dir, placed, c, lo, hi, strict);
      if (rolled === "out") return null;
      if (rolled && (!next || rolled.y > next.y)) next = rolled;
    }
    if (!next || next.y <= pt.y + EPS) return pt;
    pt = next;
  }
  return pt;
}

/**
 * pivot 둘레를 dir 쪽으로 굴려 첫 사건(다른 스쿱·바닥·벽·적도)까지 간 자리.
 * 조금도 못 움직이면 null, strict에서 테두리 위로 lo/hi를 넘으면 "out".
 */
function roll(pt: Point, pivot: BowlPlacement, dir: number, placed: BowlPlacement[], c: number,
  lo: number, hi: number, strict: boolean): Point | null | "out" {
  const d = 2 * c;
  const theta0 = Math.atan2(dir * (pt.x - pivot.x), pivot.y - pt.y); // 수직에서 굴러가는 쪽으로 잰 각
  const at = (theta: number): Point => ({ x: pivot.x + dir * d * Math.sin(theta), y: pivot.y - d * Math.cos(theta) });
  const outside = (q: Point) => q.x < lo - EPS || q.x > hi + EPS;
  // 굴러가는 동안 닿을 수 있는 것은 pivot에서 2d 안의 스쿱뿐이다.
  const near = placed.filter(o => o !== pivot && Math.hypot(o.x - pivot.x, o.y - pivot.y) < 2 * d);
  // 보울 벽은 테두리 아래에만 있다.
  const blocked = (q: Point) => q.y > floorAt(q.x, c) + 1e-4 || near.some(o => overlaps(q, o, c)) ||
    (outside(q) && (!strict || q.y >= RIM_LINE));
  const step = 0.01, end = Math.PI / 2;
  let good = theta0;
  let first = true;
  for (let theta = Math.min(theta0 + step, end); ; theta = Math.min(theta + step, end)) {
    // 적도는 정확히 pivot 높이에 둔다 — 다음 바퀴에 받침이 없어 자유 낙하한다.
    const q = theta === end ? { x: pivot.x + dir * d, y: pivot.y } : at(theta);
    if (blocked(q)) {
      // 첫 걸음에서 막혀도 틈을 좁혀 실제로 맞닿게 한다.
      let a = good, b = theta;
      for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (blocked(at(m))) b = m; else a = m; }
      return first && a - theta0 < 1e-9 ? null : at(a);
    }
    if (strict && outside(q)) return "out";
    good = theta;
    first = false;
    if (theta === end) return q;
  }
}

export function layoutBowl(scoops: BowlInput[]): BowlLayout {
  if (scoops.length === 0) return { scale: 1, placements: [], crownId: null };
  const order = dropOrder(scoops);
  const crownId = order[order.length - 1].id;
  for (const scale of SCALE_STEPS) {
    const last = scale === SCALE_STEPS.at(-1);
    const c = COLLIDE * scale;
    const lo = BOWL_CX - INNER_RX + c, hi = BOWL_CX + INNER_RX - c;
    const placed: BowlPlacement[] = [];
    let ok = true;
    for (const s of order) {
      const x0 = lo + seededUnit(s.id) * (hi - lo);
      let pt: Point | null = null;
      // 보울 밖으로 굴러떨어지면 가운데 쪽으로 당긴 x에서 다시 떨어뜨린다.
      for (let k = 0; k < REDROP_TRIES && !pt; k++)
        pt = settle(s.id, BOWL_CX + (x0 - BOWL_CX) * REDROP_PULL ** k, placed, c, lo, hi, true);
      if (!pt && last) pt = settle(s.id, x0, placed, c, lo, hi, false);
      if (!pt) { ok = false; break; }
      placed.push({ id: s.id, x: pt.x, y: pt.y });
      // 이미 장면 위를 넘었으면 이 크기는 안 된다 — 끝까지 쌓지 않고 다음 크기로.
      if (!last && pt.y / SQUASH - CROWN_CLEARANCE * scale < TOP_MARGIN) { ok = false; break; }
    }
    const placements = placed.map(p => ({ id: p.id, x: p.x, y: p.y / SQUASH }));
    const fits = ok && placements.every(p => p.y - CROWN_CLEARANCE * scale >= TOP_MARGIN);
    if (fits || last) return { scale, placements, crownId };
  }
  throw new Error("unreachable");
}

/** 앞면 몸통 곡선의 조절점: 세로는 몸통 깊이의 0.8, 가로는 테두리 반폭의 0.62. bowlPaths와 bowlHalfWidthAt이 같이 쓴다. */
const BODY_CTRL_Y = 0.8;
const BODY_CTRL_X = 0.62;

/**
 * 높이 y에서 앞면 몸통의 바깥 반폭(가운데 기준). 테두리 높이에서 BOWL_RIM_RX, 바닥에서 0이고 아래로 갈수록 준다.
 * 앞면 무늬가 몸통 안에 들어오는지 가늠할 때 쓴다. y는 BOWL_RIM_Y ~ BOWL_RIM_Y + BOWL_DEPTH 밖이면 끝값으로 자른다.
 */
export function bowlHalfWidthAt(y: number): number {
  const rx = BOWL_RIM_RX, bottom = BOWL_RIM_Y + BOWL_DEPTH;
  const at = (t: number): [number, number] => {
    const u = 1 - t;
    return [
      u * u * u * rx + 3 * u * u * t * rx + 3 * u * t * t * rx * BODY_CTRL_X,
      u * u * u * BOWL_RIM_Y + 3 * u * u * t * (BOWL_RIM_Y + BOWL_DEPTH * BODY_CTRL_Y) + 3 * u * t * t * bottom + t * t * t * bottom,
    ];
  };
  const target = Math.min(bottom, Math.max(BOWL_RIM_Y, y));
  let lo = 0, hi = 1; // 곡선의 y는 t에 따라 늘어나기만 한다
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (at(mid)[1] < target) lo = mid; else hi = mid; }
  return at(lo)[0];
}

/**
 * 받침 달린 깊은 잔 그림. back은 테두리 타원 전체(안쪽 면, 스쿱 뒤), front는 테두리 앞쪽 호에서
 * 몸통 바닥을 지나 닫는 앞면(스쿱 앞) — 맨 아래 줄 스쿱의 아랫부분을 가려 담긴 것처럼 보인다.
 * stand는 몸통 아래로 이어지는 다리와 받침이고 가장 뒤에 그린다.
 */
export function bowlPaths(cx: number): { back: string; front: string; stand: string } {
  const l = cx - BOWL_RIM_RX, r = cx + BOWL_RIM_RX, y = BOWL_RIM_Y;
  const rx = BOWL_RIM_RX, ry = BOWL_RIM_RY, bottom = BOWL_RIM_Y + BOWL_DEPTH;
  const back = `M ${l} ${y} A ${rx} ${ry} 0 1 0 ${r} ${y} A ${rx} ${ry} 0 1 0 ${l} ${y} Z`;
  const front = `M ${l} ${y} A ${rx} ${ry} 0 0 0 ${r} ${y} ` +
    `C ${r} ${y + BOWL_DEPTH * BODY_CTRL_Y} ${cx + rx * BODY_CTRL_X} ${bottom} ${cx} ${bottom} ` +
    `C ${cx - rx * BODY_CTRL_X} ${bottom} ${l} ${y + BOWL_DEPTH * BODY_CTRL_Y} ${l} ${y} Z`;
  const f = BOWL_FOOT_Y, fx = BOWL_FOOT_RX, fy = BOWL_FOOT_RY;
  const stand = `M ${cx - 20} ${bottom - 8} L ${cx - 20} ${bottom + 4} Q ${cx - 30} ${bottom + 10} ${cx - 16} ${bottom + 18} ` +
    `Q ${cx - 12} ${bottom + 24} ${cx - 16} ${f - 22} Q ${cx - 40} ${f - 12} ${cx - fx} ${f} ` +
    `A ${fx} ${fy} 0 0 0 ${cx + fx} ${f} Q ${cx + 40} ${f - 12} ${cx + 16} ${f - 22} ` +
    `Q ${cx + 12} ${bottom + 24} ${cx + 16} ${bottom + 18} Q ${cx + 30} ${bottom + 10} ${cx + 20} ${bottom + 4} L ${cx + 20} ${bottom - 8} Z`;
  return { back, front, stand };
}
