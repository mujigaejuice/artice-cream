/** Bowl drop-stack geometry: pure functions, no DOM. */
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BowlBackdrop } from "../components/BowlBackdrop";
import {
  BOWL_CX, BOWL_RIM_Y, COLLIDE, CROWN_CLEARANCE, INNER_RX, TOP_MARGIN,
  bowlPaths, dropOrder, innerFloorY, layoutBowl, seededUnit,
} from "../lib/bowl";

const make = (n: number, base = 1000, step = 7) => Array.from({ length: n }, (_, i) => ({ id: base + i * step, date: "2026-11-01",
  savedAt: `2026-11-01T${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}:00Z` }));

type P = { id: number; x: number; y: number };
/** 바닥에 닿았거나, 닿은 스쿱 둘이 음수 아닌 힘으로 중력을 버티거나, 테두리 아래 보울 벽 + 스쿱 하나. */
function restsOnSomething(p: P, earlier: P[], scale: number): boolean {
  const c = COLLIDE * scale;
  if (Math.abs(p.y - (innerFloorY(p.x) - c)) < 0.05) return true;
  const normals = earlier.filter(q => Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - 2 * c) < 0.05)
    .map(q => [(p.x - q.x) / (2 * c), (p.y - q.y) / (2 * c)]);
  if (Math.abs(p.x - BOWL_CX) >= INNER_RX - c - 0.05 && p.y >= BOWL_RIM_Y && normals.length > 0) return true;
  return normals.some(([ax, ay]) => normals.some(([bx, by]) => {
    const det = ax * by - bx * ay;
    return Math.abs(det) > 1e-9 && bx / det >= -1e-9 && -ax / det >= -1e-9;
  }));
}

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
assert.deepEqual(layoutBowl([]), { scale: 1, placements: [], topId: null });
{
  const one = layoutBowl(make(1)).placements[0];
  assert.ok(Math.abs(one.y - (innerFloorY(one.x) - COLLIDE)) < 1e-9, "a lone scoop rests on the floor");
}
for (const n of [1, 2, 3, 5, 8, 12, 15, 16, 20, 30, 50, 60, 80]) {
  const { scale, placements, topId } = layoutBowl(make(n));
  assert.equal(placements.length, n);
  const c = COLLIDE * scale;
  placements.forEach((p, i) => {
    assert.ok(Math.abs(p.x - BOWL_CX) <= INNER_RX - c + 0.01, `n=${n}: inside the bowl rim`);
    assert.ok(p.y <= innerFloorY(p.x) - c + 0.01, `n=${n}: never below the floor`);
    if (n <= 60) assert.ok(restsOnSomething(p, placements.slice(0, i), scale), `n=${n}: #${i} rests on something`);
  });
  for (let i = 0; i < placements.length; i++) for (let j = i + 1; j < placements.length; j++)
    assert.ok(Math.hypot(placements[i].x - placements[j].x, placements[i].y - placements[j].y) >= 2 * c - 0.5,
      `n=${n}: scoops ${i} and ${j} overlap`);
  assert.equal(topId, [...placements].sort((a, b) => a.y - b.y)[0].id, `n=${n}: topping goes on the highest scoop`);
  if (n <= 30) assert.ok(placements.every(p => p.y - CROWN_CLEARANCE * scale >= TOP_MARGIN - 0.01), `n=${n}: fits the scene`);
}
// 사용자마다 id 간격이 달라도 받침 성질은 같다.
for (const step of [1, 3, 7, 13, 29]) for (const base of [1, 517, 40213]) for (const n of [4, 9, 16, 33, 60]) {
  const { scale, placements } = layoutBowl(make(n, base, step));
  placements.forEach((p, i) => assert.ok(restsOnSomething(p, placements.slice(0, i), scale),
    `ids ${base}+${step}k, n=${n}: #${i} rests on something`));
}
for (let n = 2; n < 40; n++) {
  const a = layoutBowl(make(n)), b = layoutBowl(make(n + 1));
  if (a.scale === b.scale) assert.deepEqual(b.placements.slice(0, n), a.placements, `n=${n}: a new scoop never moves old ones`);
}
assert.ok(layoutBowl(make(80)).scale < 1, "many scoops shrink");

const { back, front } = bowlPaths(BOWL_CX);
assert.match(back, /^M /);
assert.match(front, /A /);
assert.match(front, /Z$/);

for (const key of ["night-sky", "pink-parlor", "turkish-stand", "evening-street"])
  assert.match(renderToStaticMarkup(createElement(BowlBackdrop, { scene: key })), /viewBox="0 0 600 400"/, key);
assert.equal(renderToStaticMarkup(createElement(BowlBackdrop, { scene: "unknown" })), "");
assert.equal(renderToStaticMarkup(createElement(BowlBackdrop, { scene: undefined })), "");

console.log("Bowl backdrops: four landscape scenes and unknown keys passed.");
console.log("Bowl layout: drop order, seeded x, determinism, rim/floor bounds, no deep overlap, every scoop rests on something, top scoop, stability and shrink passed.");
