/** Laptop bowl scene: drawing, selection to the side stage, closing and arrival; jsdom, no network. */
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement, type ReactNode } from "react";
import type { Scoop } from "../lib/feed";

async function main() {
  const dom = new JSDOM('<div id="root"></div>', { url: "https://bowl.invalid/cone", pretendToBeVisual: true });
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document,
    navigator: dom.window.navigator, self: dom.window, HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true, BroadcastChannel: undefined })) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  const { WIDE_QUERY } = await import("../lib/use-wide-layout");
  Object.defineProperty(window, "matchMedia", { configurable: true, value: (q: string) => ({
    matches: q === WIDE_QUERY, media: q, addEventListener() {}, removeEventListener() {} }) });
  dom.window.SVGElement.prototype.scrollIntoView = () => {};
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  Object.defineProperty(window, "AudioContext", { value: undefined });

  const { createRoot } = await import("react-dom/client");
  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { BowlBoard } = await import("../components/BowlBoard");
  const { layoutBowl, STAGE, BOWL_CX, BOWL_SHIFT_X, bowlHalfWidthAt } = await import("../lib/bowl");
  const { BOWL_DESIGNS } = await import("../lib/bowl-look");
  const { LINE } = await import("../lib/cone");
  const { CHERRY_FILL, COCOA_FILL, CONE_FILL, GLASS_FILL, hslStr } = await import("../lib/color");
  const router = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, push() {}, replace() {}, prefetch() {}, bfcacheId: "test" };
  const container = document.getElementById("root")!;
  const root = createRoot(container);
  const scoops: Scoop[] = [1, 2, 3, 4, 5].map(id => ({ id, articleId: 100 + id, variantId: 200 + id, domain: "cloud",
    domainLabel: "클라우드", date: `2026-11-0${id}`, title: `Article ${id}`, summaryFirstLine: null, score: 0.8,
    savedAt: `2026-11-0${id}T09:00:00Z` }));
  // history.back() delivers popstate on a later task; give it a few.
  const tick = () => act(async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setTimeout(resolve, 0)); });
  const render = async (node: ReactNode) => {
    await act(async () => { root.render(createElement(AppRouterContext.Provider, { value: router }, node)); });
  };
  const board = (props: Record<string, unknown> = {}, key = "board") =>
    render(createElement(BowlBoard, { key, scoops, initialScoopId: null, ...props }));
  const slotOf = (id: number) => container.querySelector(`[data-scoop-id="${id}"]`)!.parentElement!;
  const button = (id: number) => [...container.querySelectorAll("ul.sr-only button")]
    .find(b => b.textContent!.includes(`Article ${id}`)) as HTMLButtonElement;
  // Booleans only: inspecting a jsdom node in a failed assertion exhausts memory.
  const panel = () => container.querySelector('[aria-label="선택한 스쿱"]') != null;
  const bowl = () => container.querySelector(".ac-bowl")!.getAttribute("transform");
  try {
    await board();
    assert.equal(container.querySelector("svg.ac-svg")!.getAttribute("viewBox"), "0 0 600 400");
    assert.equal(container.querySelectorAll("[data-scoop-id]").length, 5);
    assert.equal(container.querySelector("ul.sr-only")!.getAttribute("aria-label"), "보울, 스쿱 5개");
    assert.deepEqual([...container.querySelectorAll("ul.sr-only button")].map(b => b.textContent!.match(/Article (\d)/)![1]),
      ["5", "4", "3", "2", "1"], "screen reader list reads newest first");
    const layout = layoutBowl(scoops);
    for (const p of layout.placements)
      assert.equal(slotOf(p.id).getAttribute("transform"), `translate(${p.x} ${p.y}) scale(${layout.scale})`);
    assert.equal(bowl(), "translate(0 0)");
    assert.equal(panel(), false);

    // 체리·토핑은 가장 최근 스쿱(6)에 — 이 데이터에서 가장 높은 스쿱은 5다.
    const six: Scoop[] = [...scoops, { ...scoops[0], id: 6, articleId: 106, variantId: 206, date: "2026-11-06",
      title: "Article 6", savedAt: "2026-11-06T09:00:00Z" }];
    const cherryOn = () => [...container.querySelectorAll(`circle[fill="${hslStr(CHERRY_FILL)}"]`)]
      .map(c => c.closest("[data-scoop-id]")!.getAttribute("data-scoop-id"));
    const sixBoard = (props: Record<string, unknown>, key: string) => {
      window.history.replaceState(null, "", "/cone");
      return render(createElement(BowlBoard, { key, scoops: six, initialScoopId: null, ...props }));
    };
    assert.equal([...layoutBowl(six).placements].sort((a, b) => a.y - b.y)[0].id, 5, "fixture: the highest scoop is 5");
    await sixBoard({}, "six");
    assert.deepEqual(cherryOn(), ["6"], "cherry on the newest scoop");
    await act(async () => { button(6).click(); });
    assert.deepEqual(cherryOn(), ["6"], "cherry follows the newest scoop to the stage");
    assert.match(slotOf(6).getAttribute("transform")!, new RegExp(`translate\\(${STAGE.x - BOWL_SHIFT_X} ${STAGE.y}\\)`));
    await sixBoard({ equipped: { topping: "sugar-stars" } }, "six-topping");
    const stars = container.querySelectorAll('[aria-label="설탕 별 토핑"]');
    assert.equal(stars.length, 1);
    assert.equal(stars[0].closest("[data-scoop-id]")!.getAttribute("data-scoop-id"), "6", "topping crowns the newest scoop");
    window.history.replaceState(null, "", "/cone?new=6");
    await render(createElement(BowlBoard, { key: "six-arrival", scoops: six, initialScoopId: null, justAddedId: 6 }));
    assert.deepEqual(cherryOn(), ["6"], "the arriving newest scoop carries the cherry");
    window.history.replaceState(null, "", "/cone");

    await board({ equipped: { cone: "cocoa-cone" } }, "cocoa");
    assert.equal(container.querySelector('[data-bowl="front"]')!.getAttribute("fill"), hslStr(COCOA_FILL));

    const frontFill = () => container.querySelector('[data-bowl="front"]')!.getAttribute("fill");
    const patterns = () => container.querySelectorAll("[data-bowl-pattern]").length;
    await board({ equipped: { bowl: "waffle-bowl" } }, "waffle");
    assert.equal(frontFill(), hslStr(CONE_FILL));
    assert.equal(container.querySelectorAll('[data-bowl-pattern="waffle"]').length, 1, "waffle pattern drawn once");
    await board({ equipped: { bowl: "waffle-bowl", cone: "cocoa-cone" } }, "waffle-cocoa");
    assert.equal(frontFill(), hslStr(CONE_FILL), "a bowl design beats the cocoa cone");
    for (const [key, design] of Object.entries(BOWL_DESIGNS)) {
      await board({ equipped: { bowl: key } }, `design-${key}`);
      assert.equal(container.querySelector('[data-bowl="back"]')!.getAttribute("fill"), hslStr(design.inner), `${key}: inner fill`);
      assert.equal(frontFill(), hslStr(design.front), `${key}: front fill`);
      const stand = container.querySelector('.ac-bowl > [data-bowl="stand"]');
      assert.ok(stand, `${key}: the stand moves with the bowl`);
      assert.equal(container.querySelector(".ac-bowl")!.firstElementChild, stand, `${key}: the stand is drawn behind everything`);
      assert.equal(stand!.getAttribute("fill"), frontFill(), `${key}: the stand uses the body colour`);
      assert.equal(container.querySelectorAll(`[data-bowl-pattern="${design.pattern}"]`).length, 1, `${key}: pattern`);
      // 외곽선은 무늬 위에 그려져야 무늬가 선을 넘지 않는다.
      assert.deepEqual([...container.querySelectorAll('[data-bowl-pattern], [data-bowl="front-line"]')]
        .map((node) => node.hasAttribute("data-bowl-pattern") ? "pattern" : "line"), ["pattern", "line"], `${key}: outline over pattern`);
    }
    {
      // 물방울: 줄마다 가운데 기준 좌우 대칭이고, 점이 보울 몸통과 외곽선 안에 들어온다.
      await board({ equipped: { bowl: "dot-ceramic-bowl" } }, "dots");
      const dots = [...container.querySelectorAll('[data-bowl-pattern="dots"] circle')].map((node) => ({
        x: Number(node.getAttribute("cx")), y: Number(node.getAttribute("cy")), r: Number(node.getAttribute("r")) }));
      assert.equal(dots.length, 22, "three rows: 9 + 8 + 5");
      const rows = new Map<number, number[]>();
      for (const dot of dots) {
        assert.ok(Math.abs(dot.x - BOWL_CX) + dot.r + LINE <= bowlHalfWidthAt(dot.y), `dot at ${dot.x},${dot.y} stays inside the bowl`);
        rows.set(dot.y, [...(rows.get(dot.y) ?? []), dot.x - BOWL_CX]);
      }
      for (const [y, offsets] of rows)
        assert.ok(Math.abs(offsets.reduce((sum, value) => sum + value, 0)) < 1e-6, `dot row ${y} is centred on the bowl`);
    }
    const flutes = () => container.querySelectorAll('[data-bowl-pattern="flutes"]').length;
    await board({ equipped: { bowl: "unknown-bowl" } }, "unknown-bowl");
    assert.equal(frontFill(), hslStr(GLASS_FILL), "unknown bowl key falls back to glass");
    assert.equal(flutes(), 1);
    await board({}, "plain");
    assert.equal(frontFill(), hslStr(GLASS_FILL));
    assert.equal(container.querySelectorAll('[data-glass="flute"]').length, 7);
    assert.equal(container.querySelectorAll('[data-glass="shine"]').length, 2);
    assert.deepEqual([...container.querySelectorAll('[data-bowl-pattern], [data-bowl="front-line"]')]
      .map((node) => node.hasAttribute("data-bowl-pattern") ? "pattern" : "line"), ["pattern", "line"], "glass: outline over flutes");
    await board({ equipped: { cone: "cocoa-cone" } }, "cocoa-plain");
    assert.equal(patterns(), 0, "the cocoa bowl has no pattern");

    // 상점 미리보기용: 그림만 그린다.
    const { ScoopBowl } = await import("../components/ScoopBowl");
    await render(createElement(ScoopBowl, { key: "static", scoops, interactive: false }));
    assert.equal(container.querySelectorAll("[data-scoop-id]").length, 5, "the static bowl still draws every scoop");
    assert.equal(container.querySelectorAll("ul.sr-only, button").length, 0, "no screen-reader list or buttons");
    assert.match(container.querySelector("svg.ac-svg")!.getAttribute("class")!, /pointer-events-none/);

    await board({}, "select");
    await act(async () => { button(3).click(); });
    assert.equal(new URL(window.location.href).searchParams.get("scoop"), "3");
    assert.match(bowl()!, /translate\(-100 /);
    assert.match(slotOf(3).getAttribute("transform")!, new RegExp(`translate\\(${STAGE.x - BOWL_SHIFT_X} ${STAGE.y}\\)`));
    assert.ok(panel(), "panel shows the chosen scoop");
    assert.equal(slotOf(1).getAttribute("opacity"), ".45", "other scoops fade back");

    await act(async () => { button(4).click(); });
    await tick();
    assert.equal(new URL(window.location.href).searchParams.get("scoop"), "4", "switching scoops keeps the selection open");
    assert.match(slotOf(4).getAttribute("transform")!, new RegExp(`translate\\(${STAGE.x - BOWL_SHIFT_X} ${STAGE.y}\\)`));
    const p3 = layout.placements.find(p => p.id === 3)!;
    assert.equal(slotOf(3).getAttribute("transform"), `translate(${p3.x} ${p3.y}) scale(${layout.scale})`, "previous scoop returns to its spot");

    await act(async () => { window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" })); });
    await tick();
    assert.equal(panel(), false, "Escape closes");
    assert.equal(bowl(), "translate(0 0)");

    await act(async () => { button(2).click(); });
    assert.ok(panel());
    const scene = container.querySelector(".aspect-3\\/2") as HTMLElement;
    await act(async () => { scene.dispatchEvent(new window.MouseEvent("click", { bubbles: true })); });
    await tick();
    assert.equal(panel(), false, "background click closes");

    await act(async () => { button(2).click(); });
    assert.ok(panel());
    await act(async () => { button(2).click(); });
    await tick();
    assert.equal(panel(), false, "same scoop again closes");

    window.history.replaceState(null, "", "/cone");
    await board({ initialScoopId: 999 }, "unknown");
    assert.equal(panel(), false, "unknown scoop id selects nothing");
    assert.equal(bowl(), "translate(0 0)");

    await board({ initialScoopId: 3 }, "deep-link");
    assert.ok(panel(), "?scoop= opens selected");

    window.history.replaceState(null, "", "/cone?new=5");
    await board({ justAddedId: 5 }, "arrival");
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 300)); });
    const arriving = container.querySelector('[data-scoop-id="5"]') as SVGElement;
    assert.match(arriving.getAttribute("class")!, /ac-bowl-drop/);
    assert.match(arriving.getAttribute("style") ?? "", /--ac-drop-from/);

    await render(createElement(BowlBoard, { key: "empty", scoops: [], initialScoopId: null }));
    assert.match(container.textContent!, /아직 스쿱이 없어요/);
    assert.equal(container.querySelector('a[href="/"]')!.textContent, "오늘의 아티클 읽으러 가기 →");
    console.log("Bowl board: drawing, sr list, cherry/topping on the newest scoop (also on stage and arrival), cocoa bowl, bowl designs (priority and fallback), stage selection, Escape/background/same-scoop close, unknown id, deep link, arrival and empty state passed.");
  } finally {
    await act(async () => root.unmount());
    dom.window.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
