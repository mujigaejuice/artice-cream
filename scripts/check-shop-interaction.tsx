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
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === "https://shop-auth.invalid/auth/v1/user") {
      return Response.json({ id: userId, is_anonymous: false });
    }
    if (url === "/api/shop") return Response.json({ userId, balance, spendableBalance,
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
  const render = async (key: string) => {
    await act(async () => { root.render(createElement(AppRouterContext.Provider, { value: router },
      createElement(ShopSheet, { key, userId, scoops: [], onClose() {}, onApplied(value) { equipped = value; },
        onBalanceChanged() { balanceChanges++; } }))); });
  };
  try {
    await render("adjustment-only");
    assert.match(container.textContent!, /구매 가능 0크레딧/);
    assert.match(container.textContent!, /전체 잔액 500크레딧/);
    assert.match(container.textContent!, /퀴즈를 풀어 받은 크레딧만/);
    await click("밤하늘 배경");
    assert.match(container.textContent!, /구매 가능 크레딧 120개가 더 필요해요/);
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
    await click("적용하기");
    assert.equal(equipped.background, "night-sky");
    await click("기본으로 되돌리기");
    assert.deepEqual(equipped, {});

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
    console.log("PASS web shop quiz-only affordance, purchase confirmation, equip and reset, bowl section");
  } finally {
    globalThis.fetch = originalFetch;
    await act(async () => { root.unmount(); });
    createClient().auth.stopAutoRefresh();
    dom.window.close();
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
