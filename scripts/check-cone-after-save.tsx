/** 스쿱 쌓기 직후의 콘: 저장 전에 받아 둔 캐시(새 스쿱 없음) 대신 로딩부터 보이는지. 네트워크 없음. */
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import type { Scoop } from "../lib/feed";

async function main() {
  const uid = "11111111-1111-4111-8111-111111111111";
  const dom = new JSDOM('<div id="root"></div>', { url: "https://app.invalid/cone", pretendToBeVisual: true });
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document,
    navigator: dom.window.navigator, self: dom.window, HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true, BroadcastChannel: undefined })) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://auth.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-key", NEXT_PUBLIC_API_BASE: "" });
  Object.defineProperty(window, "matchMedia", { configurable: true, value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
  Object.defineProperty(document, "fonts", { configurable: true, value: { ready: Promise.resolve() } });
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  dom.window.SVGElement.prototype.scrollIntoView = () => {};
  Object.defineProperty(globalThis, "IntersectionObserver", { value: class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } });
  dom.window.localStorage.setItem("artice-auth", JSON.stringify({ access_token: "test-token", refresh_token: "test-refresh",
    token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: uid, is_anonymous: false } }));

  const { dayKey } = await import("../lib/day");
  const { clearPageCaches, writePageCache } = await import("../lib/page-cache");
  const month = dayKey().slice(0, 7);
  const domain = { id: 1, slug: "cloud", name_ko: "클라우드" };
  const mk = (id: number): Scoop => ({ id, articleId: id, variantId: id, domain: "cloud", domainLabel: "클라우드",
    date: `${month}-0${id}`, title: `Article ${id}`, summaryFirstLine: null, score: 1 });

  // /api/cone은 테스트가 풀어 줄 때까지 붙잡아 둔다 — 콜드 스타트로 응답이 늦은 상황.
  let release!: () => void;
  let gate!: Promise<void>;
  const closeGate = () => { gate = new Promise<void>(resolve => { release = resolve; }); };
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input), dom.window.location.origin);
    if (url.pathname === "/api/cone") {
      await gate;
      return Response.json({ status: "ok", userId: uid, domains: [domain], scoops: [mk(1), mk(2)], months: [month] });
    }
    assert.equal(url.pathname, "/api/credits");
    return Response.json({ userId: uid, balance: 0, spendableBalance: 0, policyVersion: 1, earningMode: "active",
      spendingEnabled: true, hasWelcome: true, rules: { article: 10, quizBonusMax: 10, welcome: 100 },
      equipped: {}, scoopColors: {}, streak: { enabled: false, days: 0, reward: 0, blockDays: 7, daysUntilReward: 7 } });
  };

  const { createRoot } = await import("react-dom/client");
  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { default: ConePage } = await import("../app/(tabs)/cone/page");
  const router = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, push() {}, replace() {}, prefetch() {}, bfcacheId: "test" };
  const container = document.getElementById("root")!;
  const text = () => container.textContent ?? "";
  const settle = async () => { for (let i = 0; i < 4; i++) await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); }); };

  /** 캐시에 cachedIds 스쿱을 두고 url로 콘을 연다. 응답은 풀기 전까지 오지 않는다. */
  async function open(url: string, cachedIds: number[]) {
    clearPageCaches();
    writePageCache("cone", uid, { month, data: { status: "ok", userId: uid, domains: [domain],
      scoops: cachedIds.map(mk), months: [month] } });
    dom.window.history.replaceState(null, "", url);
    closeGate();
    const root = createRoot(container);
    await act(async () => { root.render(createElement(AppRouterContext.Provider, { value: router }, createElement(ConePage))); });
    await settle();
    return root;
  }
  async function close(root: ReturnType<typeof createRoot>) {
    release();
    await settle();
    await act(async () => { root.unmount(); });
  }

  // A. 저장 직후(/cone?new=2, 캐시에는 스쿱 1만): 낡은 캐시 대신 로딩, 응답이 오면 새 스쿱.
  let root = await open("/cone?new=2", [1]);
  assert.match(text(), /콘을 불러오고 있어요/, "저장 직후에는 새 스쿱 없는 캐시 대신 로딩을 보인다");
  assert.doesNotMatch(text(), /스쿱 1개/);
  release();
  await settle();
  assert.match(text(), /스쿱 2개/);
  assert.ok(container.querySelector('[data-scoop-id="2"]'), "새 스쿱이 그려진다");
  await act(async () => { root.unmount(); });

  // B. 일반 탭 이동(/cone): 캐시를 바로 보인다.
  root = await open("/cone", [1]);
  assert.match(text(), /스쿱 1개/, "저장 직후가 아니면 캐시를 바로 보인다");
  await close(root);

  // C. 응답 뒤 새로고침(/cone?new=2, 캐시에 새 스쿱이 이미 있음): 로딩 없이 캐시.
  root = await open("/cone?new=2", [1, 2]);
  assert.match(text(), /스쿱 2개/, "새 스쿱이 캐시에 있으면 로딩 없이 캐시를 보인다");
  assert.ok(container.querySelector('[data-scoop-id="2"]'));
  await close(root);

  // D. 잘못된 new(/cone?new=abc): 무시하고 캐시를 보인다.
  root = await open("/cone?new=abc", [1]);
  assert.match(text(), /스쿱 1개/, "정수가 아닌 new는 무시하고 캐시를 보인다");
  await close(root);

  console.log("cone after save: ok");
}

main().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
