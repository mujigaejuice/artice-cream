/** Bowl drop-stack geometry: pure functions, no DOM. */
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BowlBackdrop } from "../components/BowlBackdrop";
import {
  BOWL_CX, BOWL_DEPTH, BOWL_FOOT_RX, BOWL_FOOT_RY, BOWL_FOOT_Y, BOWL_RIM_RX, BOWL_RIM_RY, BOWL_RIM_Y, BOWL_VB_H, COLLIDE, CROWN_CLEARANCE, INNER_RX, SCALE_STEPS, SQUASH, TOP_MARGIN,
  bowlHalfWidthAt, bowlPaths, dropOrder, innerFloorY, layoutBowl, seededUnit,
} from "../lib/bowl";
import { R, SCOOP_BOTTOM, SCOOP_DOME } from "../lib/cone";
import { BOWL_DESIGNS, bowlLook } from "../lib/bowl-look";
import { COSMETIC_ASSETS, safeEquipped } from "../lib/cosmetics";

const make = (n: number, base = 1000, step = 7) => Array.from({ length: n }, (_, i) => ({ id: base + i * step, date: "2026-11-01",
  savedAt: `2026-11-01T${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}:00Z` }));

type P = { id: number; x: number; y: number };
/** 바닥에 닿았거나, 닿은 스쿱 둘이 음수 아닌 힘으로 중력을 버티거나, 테두리 아래 보울 벽 + 스쿱 하나. */
function restsOnSomething(p: P, earlier: P[], scale: number): boolean {
  const c = COLLIDE * scale;
  if (Math.abs(p.y - (innerFloorY(p.x, scale) - c / SQUASH)) < 0.05) return true;
  const normals = earlier.filter(q => Math.abs(Math.hypot(p.x - q.x, (p.y - q.y) * SQUASH) - 2 * c) < 0.05)
    .map(q => [(p.x - q.x) / (2 * c), ((p.y - q.y) * SQUASH) / (2 * c)]);
  if (Math.abs(p.x - BOWL_CX) >= INNER_RX - c - 0.05 && p.y >= BOWL_RIM_Y && normals.length > 0) return true;
  return normals.some(([ax, ay]) => normals.some(([bx, by]) => {
    const det = ax * by - bx * ay;
    return Math.abs(det) > 1e-9 && bx / det >= -1e-9 && -ax / det >= -1e-9;
  }));
}
/** 보울 앞면(테두리 앞쪽 호) 위로 보이는 스쿱 높이의 비율. */
const rimFrontY = (x: number) => BOWL_RIM_Y + BOWL_RIM_RY * Math.sqrt(Math.max(0, 1 - ((x - BOWL_CX) / BOWL_RIM_RX) ** 2));
const shownAboveFront = (p: P, scale: number) => {
  const top = p.y - SCOOP_DOME * R * scale, bottom = p.y + SCOOP_BOTTOM * R * scale;
  return Math.min(1, Math.max(0, (rimFrontY(p.x) - top) / (bottom - top)));
};

assert.deepEqual(dropOrder([{ id: 3, date: "2026-11-02", savedAt: "2026-11-02T00:00:00Z" },
  { id: 1, date: "2026-11-01", savedAt: "2026-11-03T00:00:00Z" }, { id: 2, date: "2026-11-05", savedAt: null }]).map(s => s.id),
  [2, 3, 1], "unsaved-time first, then by save time");
assert.deepEqual(dropOrder([{ id: 9, date: "2026-11-02" }, { id: 8, date: "2026-11-01" }, { id: 7, date: "2026-11-01" }]).map(s => s.id),
  [7, 8, 9], "ties fall back to date then id");

for (const id of [0, 1, 2, 999, 123456]) {
  const u = seededUnit(id);
  assert.ok(u >= 0 && u < 1);
  assert.equal(seededUnit(id), u, "same id, same value");
}
assert.notEqual(seededUnit(1), seededUnit(2));

assert.deepEqual(layoutBowl(make(12)), layoutBowl(make(12)), "deterministic");
assert.deepEqual(layoutBowl([]), { scale: 1, placements: [], crownId: null });
{
  // 체리·토핑은 가장 높은 스쿱이 아니라 가장 최근 스쿱(dropOrder의 마지막)에 얹는다.
  const { placements, crownId } = layoutBowl(make(30));
  assert.notEqual(crownId, [...placements].sort((a, b) => a.y - b.y)[0].id, "make(30): the newest scoop is not the highest");
  assert.equal(layoutBowl([{ id: 9, date: "2026-11-03", savedAt: null },
    { id: 4, date: "2026-11-01", savedAt: "2026-11-02T00:00:00Z" }]).crownId, 4, "a scoop without savedAt counts as older");
  assert.equal(layoutBowl([{ id: 2, date: "2026-11-05" }, { id: 3, date: "2026-11-04" }]).crownId, 2, "no savedAt: latest date");
}
{
  const one = layoutBowl(make(1)).placements[0];
  assert.ok(Math.abs(one.x - BOWL_CX) < 1e-9 && Math.abs(one.y - (innerFloorY(BOWL_CX, 1) - COLLIDE / SQUASH)) < 1e-9,
    "a lone scoop sits at the bottom middle");
}
{
  const three = layoutBowl(make(3)).placements.sort((a, b) => a.x - b.x);
  assert.ok(three.every(p => Math.abs(p.y - (innerFloorY(p.x, 1) - COLLIDE / SQUASH)) < 0.05), "the first three sit on the floor");
  assert.ok(Math.abs(three[1].x - BOWL_CX) < 1e-9, "the first three gather around the middle");
  for (let i = 1; i < 3; i++)
    assert.ok(Math.abs(Math.hypot(three[i].x - three[i - 1].x, (three[i].y - three[i - 1].y) * SQUASH) - 2 * COLLIDE) < 0.05,
      "neighbours on the floor touch");
}
assert.equal(layoutBowl(make(12)).scale, 1, "up to 12 scoops keep full size");
assert.equal(layoutBowl(make(15)).scale, 0.85, "the glass sits 60 higher, so 13-15 scoops shrink (this fixture: one step; other id patterns often two)");
for (const n of [1, 2, 3, 5, 8, 12, 15, 16, 20, 30, 50, 60, 80]) {
  const { scale, placements, crownId } = layoutBowl(make(n));
  assert.equal(placements.length, n);
  const c = COLLIDE * scale;
  placements.forEach((p, i) => {
    assert.ok(Math.abs(p.x - BOWL_CX) <= INNER_RX - c + 0.01, `n=${n}: inside the bowl rim`);
    assert.ok(p.y <= innerFloorY(p.x, scale) - c / SQUASH + 0.01, `n=${n}: never below the floor`);
    assert.ok(shownAboveFront(p, scale) >= 0.5, `n=${n}: #${i} shows at least half above the bowl front`);
    assert.ok(restsOnSomething(p, placements.slice(0, i), scale), `n=${n}: #${i} rests on something`);
  });
  for (let i = 0; i < placements.length; i++) for (let j = i + 1; j < placements.length; j++)
    assert.ok(Math.hypot(placements[i].x - placements[j].x, (placements[i].y - placements[j].y) * SQUASH) >= 2 * c - 0.5,
      `n=${n}: scoops ${i} and ${j} overlap`);
  assert.equal(crownId, dropOrder(make(n)).at(-1)!.id, `n=${n}: the crown goes on the newest scoop`);
  if (n <= 30) assert.ok(placements.every(p => p.y - CROWN_CLEARANCE * scale >= TOP_MARGIN - 0.01), `n=${n}: fits the scene`);
}
// 사용자마다 id 간격이 달라도 받침 성질은 같다.
for (const step of [1, 3, 7, 13, 29]) for (const base of [1, 517, 40213]) for (const n of [4, 9, 16, 33, 64, 80]) {
  const { scale, placements } = layoutBowl(make(n, base, step));
  placements.forEach((p, i) => assert.ok(restsOnSomething(p, placements.slice(0, i), scale),
    `ids ${base}+${step}k, n=${n}: #${i} rests on something`));
}
for (let n = 2; n < 40; n++) {
  const a = layoutBowl(make(n)), b = layoutBowl(make(n + 1));
  if (a.scale === b.scale) assert.deepEqual(b.placements.slice(0, n), a.placements, `n=${n}: a new scoop never moves old ones`);
}
assert.ok(layoutBowl(make(80)).scale < 1, "many scoops shrink");
{
  // 80개를 넘으면 마지막 크기에서 예전 벽 규칙으로 물러선다. 그래도 보울 안, 깊은 겹침 없음.
  const { scale, placements } = layoutBowl(make(100));
  assert.equal(scale, SCALE_STEPS.at(-1));
  const c = COLLIDE * scale;
  placements.forEach((p, i) => {
    assert.ok(Math.abs(p.x - BOWL_CX) <= INNER_RX - c + 0.01, "n=100: inside the bowl rim");
    for (let j = 0; j < i; j++)
      assert.ok(Math.hypot(p.x - placements[j].x, (p.y - placements[j].y) * SQUASH) >= 2 * c - 0.5, `n=100: ${i} and ${j} overlap`);
  });
}

// 보울 디자인: 장착한 보울 상품 → 코코아 콘 → 크림 순서.
assert.equal(bowlLook({}).key, "glass");
assert.equal(bowlLook({ cone: "cocoa-cone" }).key, "cocoa");
assert.equal(bowlLook({ bowl: "waffle-bowl", cone: "cocoa-cone" }).key, "waffle-bowl", "a bowl design beats the cocoa cone");
assert.equal(bowlLook(safeEquipped({ bowl: "unknown-bowl", cone: "cocoa-cone" })).key, "cocoa", "unknown bowl key falls back");
assert.equal(bowlLook(safeEquipped({ bowl: "unknown-bowl" })).key, "glass");
for (const [key, pattern] of Object.entries({ "waffle-bowl": "waffle", "dot-ceramic-bowl": "dots", "stripe-rim-bowl": "stripes" }))
  assert.equal(bowlLook({ bowl: key }).pattern, pattern, key);
assert.equal(bowlLook({}).pattern, "flutes");
assert.equal(bowlLook({ cone: "cocoa-cone" }).pattern, "none", "the cocoa bowl stays plain");

// 보울 디자인과 보울 상품은 일대일이다 — 상품만 있고 그림이 없으면 사는 사람은 기본 보울을 받는다.
assert.deepEqual(Object.keys(BOWL_DESIGNS).sort(),
  Object.entries(COSMETIC_ASSETS).filter(([, slot]) => slot === "bowl").map(([key]) => key).sort(),
  "every bowl product has a design and every design has a product");

// 앞면 몸통의 바깥 반폭: 테두리 높이에서 BOWL_RIM_RX, 바닥에서 0, 아래로 갈수록 줄어든다.
assert.ok(Math.abs(bowlHalfWidthAt(BOWL_RIM_Y) - BOWL_RIM_RX) < 1e-6);
assert.ok(bowlHalfWidthAt(BOWL_RIM_Y + BOWL_DEPTH) < 1, "the body closes at the bottom (the curve is flat there, so allow < 1)");
assert.ok(Math.abs(bowlHalfWidthAt(300) - 168.38) < 0.1, "matches the deeper body curve of bowlPaths");
for (let y = BOWL_RIM_Y; y < BOWL_RIM_Y + BOWL_DEPTH; y += 4)
  assert.ok(bowlHalfWidthAt(y + 4) < bowlHalfWidthAt(y), "the bowl narrows toward the bottom");

const { back, front, stand } = bowlPaths(BOWL_CX);
assert.match(back, /^M /);
assert.match(front, /A /);
assert.match(front, /Z$/);
const cupBottom = BOWL_RIM_Y + BOWL_DEPTH;
assert.ok(stand.startsWith(`M ${BOWL_CX - 20} ${cupBottom - 8} `), "the stem starts tucked under the cup");
assert.ok(stand.includes(`A ${BOWL_FOOT_RX} ${BOWL_FOOT_RY} 0 0 0 ${BOWL_CX + BOWL_FOOT_RX} ${BOWL_FOOT_Y}`), "foot front edge");
assert.match(stand, /Z$/);
assert.ok(BOWL_FOOT_Y + BOWL_FOOT_RY <= BOWL_VB_H - 6, "the foot stays inside the scene");
assert.ok(BOWL_FOOT_RX < BOWL_RIM_RX * 0.7, "the foot is narrower than the rim");

for (const key of ["night-sky", "pink-parlor", "turkish-stand", "evening-street"])
  assert.match(renderToStaticMarkup(createElement(BowlBackdrop, { scene: key })), /viewBox="0 0 600 400"/, key);
assert.equal(renderToStaticMarkup(createElement(BowlBackdrop, { scene: "unknown" })), "");
assert.equal(renderToStaticMarkup(createElement(BowlBackdrop, { scene: undefined })), "");

console.log("Bowl backdrops: four landscape scenes and unknown keys passed.");
console.log("Bowl layout: drop order, seeded x, determinism, rim/floor bounds, no deep overlap, every scoop rests on something, bottom-middle start, half shown above the bowl front, crown on the newest scoop, bowl design priority, stability and shrink passed.");
