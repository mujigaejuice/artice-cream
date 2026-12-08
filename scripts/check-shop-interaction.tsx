/** Web shop interaction: adjusted balance cannot buy, quiz balance can buy and equip. */
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import type { Equipped } from "../lib/cosmetics";

async function main() {
  const dom = new JSDOM('<div id="root"></div>', { url: "https://shop-ui.invalid/cone/" });
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document,
    navigator: dom.window.navigator, self: dom.window, HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true, BroadcastChannel: undefined })) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  const userId = "11111111-1111-4111-8111-111111111111";
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://shop-auth.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture", NEXT_PUBLIC_API_BASE: "" });
  dom.window.localStorage.setItem("artice-auth", JSON.stringify({
    access_token: "fixture", refresh_token: "refresh", token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: userId, is_anonymous: false },
  }));
  const { createRoot } = await import("react-dom/client");
  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { ShopSheet } = await import("../components/ShopSheet");
  const { createClient } = await import("../lib/supabase/client");
  const container = document.getElementById("root")!;
  const root = createRoot(container);
  const router = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, push() {},
    replace() {}, prefetch() {}, bfcacheId: "fixture" };
  let balance = 500;
  let spendableBalance = 0;
  let ownedIds = new Set<string>();
  let equipped: Equipped = {};
  let purchases = 0;
  let balanceChanges = 0;
  type Product = { id: string; slot: string; nameKo: string; price: number; assetKey: string;
    catalogVersion: number; isActive: boolean };
  const product: Product = { id: "night-sky", slot: "background", nameKo: "밤하늘 배경", price: 120,
    assetKey: "night-sky", catalogVersion: 1, isActive: true };
  const waffle: Product = { id: "waffle-bowl", slot: "bowl", nameKo: "와플 보울", price: 140,
    assetKey: "waffle-bowl", catalogVersion: 1, isActive: true };
  const dotCeramic: Product = { id: "dot-ceramic-bowl", slot: "bowl", nameKo: "물방울 도자기 보울", price: 140,
    assetKey: "dot-ceramic-bowl", catalogVersion: 1, isActive: true };
  const stripeRim: Product = { id: "stripe-rim-bowl", slot: "bowl", nameKo: "줄무늬 테두리 보울", price: 140,
    assetKey: "stripe-rim-bowl", catalogVersion: 1, isActive: true };
  let catalog: Product[] = [product];
  const shopMonths: Array<string | null> = [];
  const equipMonths: string[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === "https://shop-auth.invalid/auth/v1/user") {
      return Response.json({ id: userId, is_anonymous: false });
    }
    if (url.startsWith("/api/shop")) shopMonths.push(new URL(url, "https://shop-ui.invalid").searchParams.get("month"));
    if (url.startsWith("/api/shop")) return Response.json({ userId, balance, spendableBalance,
      spendingEnabled: true, items: catalog.map((entry) => ({ ...entry, owned: ownedIds.has(entry.id) })),
      ownedItems: [...ownedIds], equipped });
    if (url === "/api/credits/spend") {
      purchases++;
      const body = JSON.parse(String(init?.body));
      const bought = catalog.find((entry) => entry.id === body.itemId)!;
      assert.deepEqual(body, { itemId: bought.id, catalogVersion: 1 });
      assert.ok(spendableBalance >= bought.price);
      ownedIds.add(bought.id);
      balance -= bought.price;
      spendableBalance -= bought.price;
      return Response.json({ status: "purchased", itemId: bought.id, balance, spendableBalance });
    }
    if (url === "/api/cosmetics/equip") {
      const body = JSON.parse(String(init?.body));
      equipMonths.push(body.month);
      const next: Record<string, string> = { ...equipped };
      if (body.itemId) {
        assert.equal(catalog.find((entry) => entry.id === body.itemId)!.slot, body.slot);
        next[body.slot] = body.itemId;
      } else delete next[body.slot];
      equipped = next as Equipped;
      return Response.json({ userId, status: "equipped", equipped });
    }
    throw new Error(`Unexpected ${url}`);
  };
  const click = async (label: string) => {
    const button = [...container.querySelectorAll("button")].find((node) => node.textContent?.includes(label));
    assert.ok(button, `Missing button: ${label}`);
    await act(async () => { button.click(); });
  };
  const render = async (key: string, month = "2026-10") => {
    await act(async () => { root.render(createElement(AppRouterContext.Provider, { value: router },
      createElement(ShopSheet, { key, userId, month, currentMonth: "2026-12", scoops: [], onClose() {},
        onApplied(value) { equipped = value; }, onBalanceChanged() { balanceChanges++; } }))); });
  };
  // 두 화면: 이미 산 꾸미기(보유 중)와 아직 안 산 꾸미기(상점).
  const tab = (name: string) => [...container.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    .find((node) => node.textContent?.startsWith(name))!;
  const panel = () => container.querySelector('[role="tabpanel"]')!;
  const openTab = async (name: string) => { await act(async () => { tab(name).click(); }); };
  try {
    await render("adjustment-only");
    assert.deepEqual(shopMonths, ["2026-10"], "the shop reads the month being decorated");
    assert.match(container.textContent!, /2026년 10월 콘에 적용돼요/);
    assert.match(container.textContent!, /배경음악은 모든 달에 함께 적용돼요/);
    assert.equal(container.querySelectorAll('[role="tab"]').length, 2);
    assert.equal(tab("상점").getAttribute("aria-selected"), "true", "with nothing bought the shop screen opens first");
    assert.match(tab("보유 중").textContent!, /0/);
    assert.match(panel().textContent!, /밤하늘 배경/);
    await openTab("보유 중");
    assert.equal(tab("보유 중").getAttribute("aria-selected"), "true");
    assert.doesNotMatch(panel().textContent!, /밤하늘 배경/, "an unbought item is not on the owned screen");
    assert.match(panel().textContent!, /아직 산 꾸미기가 없어요/);
    await click("상점 둘러보기");
    assert.equal(tab("상점").getAttribute("aria-selected"), "true");
    // 화살표 키로 탭을 옮긴다.
    await act(async () => { tab("상점").dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); });
    assert.equal(tab("보유 중").getAttribute("aria-selected"), "true");
    assert.equal(document.activeElement, tab("보유 중"));
    await openTab("상점");
    assert.match(container.textContent!, /구매 가능 0크레딧/);
    assert.match(container.textContent!, /전체 잔액 500크레딧/);
    assert.match(container.textContent!, /퀴즈를 풀어 받은 크레딧만/);
    await click("밤하늘 배경");
    assert.match(container.textContent!, /구매 가능 크레딧 120개가 더 필요해요/);
    // 크레딧이 모자라도 구매 버튼은 미리보기 바로 아래에 보인다 — 눌러지지 않고 이유가 함께 나온다.
    const buyButton = () => [...container.querySelectorAll<HTMLButtonElement>("button")]
      .find((node) => node.textContent?.includes("크레딧으로 구매"));
    assert.ok(buyButton(), "the purchase button is shown even when credits are short");
    assert.equal(buyButton()!.disabled, true, "a short balance disables the purchase button");
    assert.equal(buyButton()!.getAttribute("aria-describedby"), "shop-buy-reason");
    const previewBox = container.querySelector('[data-shop-preview]')!;
    assert.ok(previewBox, "the big preview is marked");
    assert.equal(previewBox.compareDocumentPosition(buyButton()!) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING,
      dom.window.Node.DOCUMENT_POSITION_FOLLOWING, "the purchase button follows the preview");
    await act(async () => { buyButton()!.click(); });
    assert.doesNotMatch(container.textContent!, /구매 확인/, "a disabled purchase button does nothing");
    assert.equal(purchases, 0);

    balance = 620;
    spendableBalance = 120;
    await render("quiz-earned");
    await click("밤하늘 배경");
    await click("120크레딧으로 구매");
    assert.match(container.textContent!, /구매 후 사용 가능한 크레딧은 0개/);
    await click("구매 확인");
    assert.equal(purchases, 1);
    assert.equal(balanceChanges, 1);
    assert.match(container.textContent!, /구매 가능 0크레딧/);
    assert.equal(tab("보유 중").getAttribute("aria-selected"), "true", "a fresh purchase moves to the owned screen");
    assert.match(panel().textContent!, /밤하늘 배경/);
    await click("적용하기");
    assert.equal(equipped.background, "night-sky");
    assert.deepEqual(equipMonths, ["2026-10"], "applying decorates the month being viewed");
    await openTab("상점");
    assert.doesNotMatch(panel().textContent!, /밤하늘 배경/, "a bought item leaves the shop screen");
    assert.match(panel().textContent!, /모든 꾸미기를 모았어요/);
    await openTab("보유 중");
    await click("기본으로 되돌리기");
    assert.deepEqual(equipped, {});
    await render("this-month", "2026-12");
    assert.match(container.textContent!, /이번 달\(12월\) 콘에 적용돼요/);
    assert.equal(tab("보유 중").getAttribute("aria-selected"), "true", "with something bought the owned screen opens first");

    // 보울 슬롯: 보울 모양 미리보기, 구매, 장착, 되돌리기.
    const bowlSection = () => container.querySelector('section[aria-label="보울"]');
    const patterns = () => container.querySelectorAll('[data-bowl-pattern="waffle"]').length;
    const NOTE = /노트북처럼 넓은 화면의 내 콘 보울에 적용돼요/;
    ownedIds = new Set(); equipped = {}; catalog = [product]; balance = 500; spendableBalance = 0;
    await render("no-bowl-products");
    assert.equal(bowlSection(), null, "a shop without bowl products draws no empty bowl section");

    catalog = [product, { ...waffle, isActive: false }, dotCeramic, stripeRim];
    await render("bowl-inactive");
    assert.ok(bowlSection(), "bowl section is listed");
    const waffleFront = bowlSection()!.querySelector('[data-bowl="front"]');
    assert.ok(waffleFront, "the card previews the bowl, not a cone");
    // 배경(slice)과 보울(meet)이 같은 배율로 맞으려면 카드가 보울 장면과 같은 3:2여야 한다.
    assert.match(waffleFront.closest("div.relative.isolate")!.getAttribute("class")!, /aspect-3\/2/);
    const clipIds = [...container.querySelectorAll("clipPath[id]")].map((node) => node.id);
    assert.ok(clipIds.length >= 6, "each bowl card draws its own clip paths");
    assert.equal(new Set(clipIds).size, clipIds.length, "clipPath ids stay unique across the shop grid");
    assert.equal(patterns(), 1, "only the card draws the waffle bowl before selecting");
    await click("와플 보울");
    assert.match(container.textContent!, NOTE);
    assert.equal(patterns(), 2, "selecting shows the big bowl preview");
    assert.match(container.textContent!, /판매 준비 중이에요/, "inactive bowl cannot be bought");
    assert.equal([...container.querySelectorAll<HTMLButtonElement>("button")]
      .find((node) => node.textContent?.includes("140크레딧으로 구매"))?.disabled, true,
      "an inactive item shows a disabled purchase button");

    catalog = [product, waffle];
    balance = 640; spendableBalance = 140;
    await render("bowl-shop");
    await click("와플 보울");
    assert.match(container.textContent!, NOTE);
    await click("140크레딧으로 구매");
    await click("구매 확인");
    await click("적용하기");
    assert.equal(equipped.bowl, "waffle-bowl");
    const reset = [...bowlSection()!.querySelectorAll("button")].find((node) => node.textContent?.includes("기본으로 되돌리기"));
    assert.ok(reset, "bowl section can be reset to the default bowl");
    await act(async () => { reset.click(); });
    assert.equal(equipped.bowl, undefined, "reset sends slot bowl with a null item");

    // 토핑마다 어디에 올라가는지 알려 준다 — 드리즐·스프링클은 모든 스쿱, 나머지는 가장 최근 스쿱.
    const drizzle: Product = { id: "chocolate-drizzle", slot: "topping", nameKo: "초코 드리즐", price: 150,
      assetKey: "chocolate-drizzle", catalogVersion: 1, isActive: true };
    catalog = [drizzle, { ...drizzle, id: "fresh-strawberry", nameKo: "생딸기 토핑", assetKey: "fresh-strawberry" }];
    ownedIds = new Set(); equipped = {};
    await render("toppings");
    await click("초코 드리즐");
    assert.match(container.textContent!, /모든 스쿱에 입혀져요/);
    await click("생딸기 토핑");
    assert.match(container.textContent!, /가장 최근 스쿱에 올라가요/);
    console.log("PASS web shop owned/shop screens, month-scoped equip, quiz-only affordance, purchase, reset, bowl section");
  } finally {
    globalThis.fetch = originalFetch;
    await act(async () => { root.unmount(); });
    createClient().auth.stopAutoRefresh();
    dom.window.close();
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
