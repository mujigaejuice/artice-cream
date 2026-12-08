/** Check catalog coverage and the shared scoop silhouette used by every topping. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ScoopBowl } from "../components/ScoopBowl";
import { ScoopCone } from "../components/ScoopCone";
import { ConeScene } from "../components/ConeScene";
import { CHERRY_FILL, hslStr } from "../lib/color";
import { COSMETIC_ASSETS, safeEquipped, safeScoopColors } from "../lib/cosmetics";
import { DOME } from "../components/ScoopTopping";
import { gelatoScoopPath, scoopPath } from "../lib/cone";
import { DEFAULT_MUSIC_SOURCE, MUSIC_TRACKS, musicSource } from "../lib/shop-music";
import type { Scoop } from "../lib/feed";

for (const file of ["20261025160738_cosmetic_shop.sql", "20261026184211_music_shop.sql",
  "20261026192933_expanded_cone_cosmetics.sql", "20261130120000_bowl_cosmetics.sql"]) {
  const migration = readFileSync(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8");
  let bowlRows = 0;
  for (const [, id, slot, asset] of migration.matchAll(
    /\('([a-z-]+)','(palette|cone|topping|background|texture|music|bowl)','[^']+',\d+,'([a-z-]+)',\d+\)/g
  )) {
    assert.equal(COSMETIC_ASSETS[asset as keyof typeof COSMETIC_ASSETS], slot, `${id}: asset and slot`);
    if (slot === "bowl") bowlRows++;
  }
  // 정규식이 조용히 아무것도 못 잡는 실수를 막는다.
  assert.equal(bowlRows, file === "20261130120000_bowl_cosmetics.sql" ? 3 : 0, `${file}: bowl seed rows`);
}
assert.equal(Object.keys(COSMETIC_ASSETS).length, 20);
for (const key of Object.keys(MUSIC_TRACKS) as Array<keyof typeof MUSIC_TRACKS>) {
  assert.equal(COSMETIC_ASSETS[key], "music");
  assert.ok(readFileSync(new URL(`../public${MUSIC_TRACKS[key].source}`, import.meta.url)).length > 100_000);
  assert.equal(musicSource(key), MUSIC_TRACKS[key].source);
}
assert.equal(musicSource("unknown"), DEFAULT_MUSIC_SOURCE);

const scoop: Scoop = { id: 1, variantId: 1, articleId: 1, domain: "cloud", domainLabel: "클라우드",
  date: "2026-10-27", title: "Fixture", summaryFirstLine: null, score: 1 };
const markup = (equipped?: Record<string, string>, scoopColors?: Record<string, string>) =>
  renderToStaticMarkup(createElement(ScoopCone, { scoops: [scoop], equipped, scoopColors,
    interactive: false }));
const plain = markup();
assert.match(plain, /아이스크림 콘, 스쿱 1개/);
assert.doesNotMatch(plain, /설탕 별 토핑/);
assert.match(markup({ topping: "sugar-stars" }), /설탕 별 토핑/);
assert.match(markup({ cone: "cocoa-cone" }), /hsl\(25, 43%, 43%\)/);
assert.notEqual(markup({ palette: "berry-palette" }, { cloud: "#8A6CCF" }), plain);
assert.equal(markup({ palette: "berry-palette" }), plain);

const original = scoopPath();
const gelato = gelatoScoopPath();
const firstArc = (path: string) => path.match(/^(M .*? A .*?)(?: A | C )/)?.[1];
assert.equal(firstArc(gelato), firstArc(original), "gelato keeps the original upper dome");
assert.notEqual(gelato, original, "gelato has a different lower silhouette");
assert.equal(gelato.split(" A ").length - 1, 2, "gelato is a complete circle of two arcs");
assert.doesNotMatch(gelato, / C /);
const gelatoMarkup = markup({ texture: "gelato-folds" });
assert.match(gelatoMarkup, /ac-gelato-shade/);
const conePath = (svg: string) => svg.match(/class="ac-cone"[^>]*><path d="([^"]+)"/)?.[1];
assert.equal(conePath(gelatoMarkup), conePath(plain), "gelato keeps the original cone dimensions");
assert.ok(gelatoMarkup.indexOf('class="ac-cone"') > gelatoMarkup.indexOf('class="ac-slot"'),
  "the cone covers the lower gelato scoop");
assert.ok(plain.indexOf('class="ac-cone"') < plain.indexOf('class="ac-slot"'),
  "ordinary scoops remain in front of the cone");
assert.match(markup({ texture: "cloud-swirl" }), /ac-scoop-clip/);
for (const [key, label] of Object.entries({
  "rainbow-sprinkles": "무지개 스프링클",
})) {
  assert.match(markup({ topping: key }), new RegExp(`aria-label="${label}" clip-path=`),
    `${key} stays on the scoop`);
}
// 토핑은 스쿱 위에 얹힌다 — 떠 있지 않다(돔 반지름 DOME, 원점 = 돔 중심).
const translates = (svg: string, label: string) => {
  const start = svg.indexOf(`aria-label="${label}"`);
  assert.ok(start >= 0, `${label} rendered`);
  return [...svg.slice(start).matchAll(/translate\((-?[\d.]+) (-?[\d.]+)\)/g)]
    .map(([, x, y]) => [Number(x), Number(y)] as const);
};
const strawberry = translates(markup({ topping: "fresh-strawberry" }), "딸기 토핑")[0];
assert.ok(strawberry[1] + 12.5 > -DOME, "the strawberry tip sinks into the dome");
const crownStar = translates(markup({ topping: "sugar-stars" }), "설탕 별 토핑").at(-1)!;
assert.ok(crownStar[1] + 10.5 * Math.cos(Math.PI / 5) > -DOME, "the crown star's lower points sink into the dome");
const cubes = translates(markup({ topping: "cheese-cubes" }), "치즈 큐브");
assert.equal(cubes.length, 3);
for (const [x, y] of cubes) assert.ok(Math.hypot(x, y) < DOME, `cheese cube at ${x},${y} rests in the dome`);
assert.match(markup({ topping: "chocolate-drizzle" }), new RegExp(`A ${DOME} ${DOME} 0 0 1`),
  "the chocolate cap follows the dome arc, so it never widens the silhouette");
// 초코 드리즐·무지개 스프링클은 스쿱마다 입힌다. 얹는 토핑(별·치즈·딸기)은 가장 최근 스쿱 하나에만.
// 입히는 토핑이면 가장 최근 스쿱에 체리가 그대로 남아 맨 위를 알려 준다.
const stack: Scoop[] = [1, 2, 3].map((id) => ({ ...scoop, id, articleId: id }));
const count = (svg: string, needle: string) => svg.split(needle).length - 1;
const cherry = hslStr(CHERRY_FILL);
for (const render of [
  (equipped: Record<string, string>) => renderToStaticMarkup(createElement(ScoopCone, {
    scoops: stack, equipped, interactive: false })),
  (equipped: Record<string, string>) => renderToStaticMarkup(createElement(ScoopBowl, {
    scoops: stack, equipped, interactive: false })),
]) {
  assert.equal(count(render({ topping: "chocolate-drizzle" }), 'aria-label="초코 드리즐"'), 3,
    "chocolate drizzle coats every scoop");
  assert.equal(count(render({ topping: "rainbow-sprinkles" }), 'aria-label="무지개 스프링클"'), 3,
    "rainbow sprinkles coat every scoop");
  assert.equal(count(render({ topping: "chocolate-drizzle" }), cherry), 1, "the latest drizzled scoop keeps its cherry");
  assert.equal(count(render({ topping: "rainbow-sprinkles" }), cherry), 1, "the latest sprinkled scoop keeps its cherry");
  for (const [key, label] of [["sugar-stars", "설탕 별 토핑"], ["cheese-cubes", "치즈 큐브"],
    ["fresh-strawberry", "딸기 토핑"]]) {
    const svg = render({ topping: key });
    assert.equal(count(svg, `aria-label="${label}"`), 1, `${key} crowns only the latest scoop`);
    assert.equal(count(svg, cherry), 0, `${key} replaces the cherry`);
  }
}
for (const scene of ["night-sky", "pink-parlor", "turkish-stand", "evening-street"]) {
  assert.match(renderToStaticMarkup(createElement(ConeScene, { scene })), /<svg/);
  // 스쿱이 많아 콘이 길어지면 장면 위쪽을 늘린다 — 잘라 내며 확대하지 않는다.
  const tall = renderToStaticMarkup(createElement(ConeScene, { scene, scoopCount: 14 }));
  const [, minY, , height] = tall.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  assert.ok(minY < 0 && minY + height === 480, `${scene}: a tall cone extends the scene upward`);
  assert.match(renderToStaticMarkup(createElement(ConeScene, { scene, scoopCount: 2 })), /viewBox="0 0 360 480"/);
}
assert.deepEqual(safeScoopColors({ cloud: "#8a6ccf", bad: "#FFFFFF", infra: "red" }),
  { cloud: "#8A6CCF" });
assert.deepEqual(safeEquipped({ topping: "unknown" }), {});
assert.equal(markup({ topping: "unknown" }), plain);
console.log("PASS catalog assets, spherical gelato, grounded toppings, scenes and account colors");
