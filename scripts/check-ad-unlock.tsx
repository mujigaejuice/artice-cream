/**
 * Web rewarded ad (GPT) → existing nonce redemption. 광고.md §2.
 * GPT is a third-party script, so a fake `googletag` stands in for it; no network or browser session.
 */
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement, Fragment } from "react";

import type { TodayPick } from "../lib/feed";

type Listener = (event: Record<string, unknown>) => void;

/** Just enough of GPT for one rewarded slot at a time. */
function fakeGpt({ supported = true } = {}) {
  const listeners = new Map<string, Set<Listener>>();
  const defined: string[] = [];
  const slots: object[] = [];
  const displayed: object[] = [];
  const destroyed: object[] = [];
  let shown = 0;
  const pubads = {
    addEventListener(type: string, fn: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: Listener) { listeners.get(type)?.delete(fn); },
  };
  const googletag = {
    apiReady: true,
    cmd: { push: (fn: () => void) => fn() },
    enums: { OutOfPageFormat: { REWARDED: "REWARDED" } },
    defineOutOfPageSlot(unit: string, format: unknown) {
      assert.equal(format, "REWARDED");
      defined.push(unit);
      if (!supported) return null;
      const slot = { addService: () => slot };
      slots.push(slot);
      return slot;
    },
    pubads: () => pubads,
    enableServices() {},
    display(slot: object) { displayed.push(slot); },
    destroySlots(list: object[]) { destroyed.push(...list); return true; },
  };
  const current = () => slots.at(-1)!;
  return {
    googletag, defined, displayed, destroyed,
    shown: () => shown,
    listenerCount: () => [...listeners.values()].reduce((n, set) => n + set.size, 0),
    current,
    emit(type: string, event: Record<string, unknown> = {}) {
      const payload = { slot: current(), ...event };
      if (type === "rewardedSlotReady") Object.assign(payload, { makeRewardedVisible: () => { shown++; } });
      for (const fn of [...(listeners.get(type) ?? [])]) fn(payload);
    },
  };
}

async function main() {
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>',
    { url: "https://ads-ui.invalid/" });
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document,
    navigator: dom.window.navigator, self: dom.window, HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true, BroadcastChannel: undefined })) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://ads-auth.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture", NEXT_PUBLIC_API_BASE: "" });
  dom.window.localStorage.setItem("artice-auth", JSON.stringify({
    access_token: "fixture", refresh_token: "refresh", token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: "11111111-1111-4111-8111-111111111111", is_anonymous: false },
  }));

  const { createRoot } = await import("react-dom/client");
  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { AdUnlockButton, AdUnlockMessage, AdUnlockProvider } = await import("../components/AdUnlockButton");
  const { ArticleCard } = await import("../components/ArticleCard");
  const { default: TodayPage } = await import("../app/(tabs)/page");
  const { DEMO_REWARDED_UNIT, prepareRewardedAd, rewardedAdUnit } = await import("../lib/ads");

  const container = document.getElementById("root")!;
  const root = createRoot(container);
  const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  const button = () => container.querySelector("button")!;
  const text = () => container.textContent ?? "";
  const click = async () => { await act(async () => { button().click(); }); await flush(); };

  const lockedPick = (variantId: number): TodayPick => ({ variantId, articleId: variantId / 10, level: 2,
    title: `글 ${variantId}`, summary: "요약", readingMinutes: 3, sourceName: null, imageUrl: null, publishedAt: null,
    completedNotSaved: false, progressStatus: null,
    domain: { id: 1, slug: "cloud", name_ko: "클라우드", name_en: null, rss_topic: null, active: true } });

  // fetch: GET issues a nonce at once; POSTs wait until the test answers them. The feed answers at once.
  const originalFetch = globalThis.fetch;
  const posts: { body: unknown; resolve: (r: Response) => void }[] = [];
  let gets = 0;
  let feedQuota = { remaining: 0, canRead: false, canUnlockWithAd: true };
  globalThis.fetch = async (input, init) => {
    if (String(input) === "/api/feed") {
      return Response.json({ status: "ok", picks: [lockedPick(20), lockedPick(30)], originals: [], domains: [],
        selectedDomainIds: [], quota: feedQuota });
    }
    assert.equal(String(input), "/api/ads/reward");
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer fixture");
    if ((init?.method ?? "GET") === "GET") { gets++; return Response.json({ nonce: `nonce-${gets}` }); }
    return new Promise<Response>((resolve) => posts.push({ body: JSON.parse(String(init!.body)), resolve }));
  };
  const answerPost = (response: Response) => act(async () => { posts.shift()!.resolve(response); });

  let unlocked = 0;
  const onUnlocked = () => { unlocked++; };
  const mount = async (gpt?: ReturnType<typeof fakeGpt>) => {
    Object.defineProperty(window, "googletag", { configurable: true, writable: true, value: gpt?.googletag });
    await act(async () => { root.render(null); });
    await act(async () => { root.render(createElement(AdUnlockButton, { key: Math.random(), onUnlocked })); });
    await flush();
  };
  const setUnit = (demo: boolean) => {
    delete process.env.NEXT_PUBLIC_GAM_REWARDED_UNIT;
    if (demo) process.env.NEXT_PUBLIC_ADS_DEMO = "1"; else delete process.env.NEXT_PUBLIC_ADS_DEMO;
  };

  try {
    // Which unit: none → stub; demo flag → Google's demo unit, even over a configured one.
    setUnit(false);
    assert.equal(rewardedAdUnit(), null);
    process.env.NEXT_PUBLIC_GAM_REWARDED_UNIT = " /123/artice_rewarded ";
    assert.equal(rewardedAdUnit(), "/123/artice_rewarded");
    process.env.NEXT_PUBLIC_ADS_DEMO = "1";
    assert.equal(rewardedAdUnit(), DEMO_REWARDED_UNIT);
    assert.equal(DEMO_REWARDED_UNIT, "/22639388115/rewarded_web_example");
    setUnit(true);

    // Success: ready → click → nonce → ad shown → granted posts the nonce → close → unlocked.
    let gpt = fakeGpt();
    await mount(gpt);
    assert.equal(button().disabled, true, "nothing to show until the ad is ready");
    assert.match(button().textContent!, /광고 불러오는 중/);
    assert.deepEqual(gpt.defined, [DEMO_REWARDED_UNIT]);
    assert.equal(gpt.displayed.length, 1);
    const foreign = { addService: () => foreign };
    await act(async () => { gpt.emit("rewardedSlotReady", { slot: foreign }); });
    assert.equal(button().disabled, true, "events for other slots are ignored");
    await act(async () => { gpt.emit("rewardedSlotReady"); });
    assert.equal(button().disabled, false);
    assert.match(button().textContent!, /광고 보고 한 편 더 읽기/);
    await click();
    assert.equal(gets, 1, "nonce first");
    assert.equal(gpt.shown(), 1, "then the ad is made visible");
    assert.equal(button().disabled, true);
    assert.match(button().textContent!, /광고 재생 중/);
    await act(async () => { gpt.emit("rewardedSlotGranted", { payload: { type: "coins", amount: 20 } }); });
    assert.deepEqual(posts.map((p) => p.body), [{ nonce: "nonce-1" }], "redeemed as soon as Google grants");
    await act(async () => { gpt.emit("rewardedSlotClosed"); });
    await flush();
    assert.equal(unlocked, 0, "not before the server confirms");
    await answerPost(Response.json({ quota: {} }));
    await flush();
    assert.equal(unlocked, 1);
    assert.deepEqual(gpt.destroyed, [gpt.current()], "used slot is destroyed");
    assert.equal(gpt.listenerCount(), 0, "listeners are removed with the slot");

    // Closed before the reward: no redemption, explain, and prepare a fresh slot.
    gpt = fakeGpt();
    await mount(gpt);
    await act(async () => { gpt.emit("rewardedSlotReady"); });
    const first = gpt.current();
    await click();
    await act(async () => { gpt.emit("rewardedSlotClosed"); });
    await flush();
    assert.equal(posts.length, 0);
    assert.equal(unlocked, 1);
    assert.match(text(), /광고를 끝까지 봐야 한 편 더 열려요/);
    assert.deepEqual(gpt.destroyed, [first]);
    assert.equal(gpt.defined.length, 2, "a new slot for another try");
    assert.match(button().textContent!, /광고 불러오는 중/);

    // Daily cap reached on redemption: say so, do not unlock, do not offer another ad.
    gpt = fakeGpt();
    await mount(gpt);
    await act(async () => { gpt.emit("rewardedSlotReady"); });
    await click();
    await act(async () => { gpt.emit("rewardedSlotGranted"); });
    await act(async () => { gpt.emit("rewardedSlotClosed"); });
    await answerPost(Response.json({ error: "daily ad unlock limit reached" }, { status: 429 }));
    await flush();
    assert.equal(unlocked, 1);
    assert.match(text(), /오늘 광고로 열 수 있는 만큼 다 열었어요/);
    assert.equal(button().disabled, true);
    assert.equal(gpt.defined.length, 1, "no new ad after the cap");

    // Page or device not supported: defineOutOfPageSlot returns null.
    gpt = fakeGpt({ supported: false });
    await mount(gpt);
    assert.match(text(), /이 화면에서는 광고를 볼 수 없어요/);
    assert.equal(button().disabled, true);
    assert.equal(gpt.displayed.length, 0);

    // No fill: explain and let the reader ask again.
    gpt = fakeGpt();
    await mount(gpt);
    await act(async () => { gpt.emit("slotRenderEnded", { isEmpty: true }); });
    await flush();
    assert.match(text(), /지금은 보여줄 광고가 없어요/);
    assert.equal(gpt.destroyed.length, 1);
    assert.equal(button().disabled, false);
    assert.match(button().textContent!, /광고 다시 불러오기/);
    await click();
    assert.equal(gpt.defined.length, 2);
    assert.match(button().textContent!, /광고 불러오는 중/);

    // Leaving the screen while an ad is pending destroys it.
    await act(async () => { root.render(null); });
    await flush();
    assert.equal(gpt.destroyed.length, 2);
    assert.equal(gpt.listenerCount(), 0);

    // Script blocked (ad blocker): GPT is injected once, its error is reported.
    await mount(undefined);
    const scripts = document.head.querySelectorAll('script[src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"]');
    assert.equal(scripts.length, 1);
    await act(async () => { scripts[0].dispatchEvent(new dom.window.Event("error")); });
    await flush();
    assert.match(text(), /광고를 불러오지 못했어요/);
    assert.equal(button().disabled, true);

    // ── One screen, one slot: the filter-row pill and every locked card share a provider. ──
    const pushes: string[] = [];
    const router = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, prefetch() {}, replace() {}, bfcacheId: "test",
      push(href: string) { pushes.push(href); } };
    const withRouter = (child: ReturnType<typeof createElement>) =>
      createElement(AppRouterContext.Provider, { value: router }, child);
    const mountShared = async (next: ReturnType<typeof fakeGpt>, enabled = true) => {
      Object.defineProperty(window, "googletag", { configurable: true, writable: true, value: next.googletag });
      await act(async () => { root.render(null); });
      await act(async () => {
        root.render(withRouter(createElement(Fragment, { key: Math.random() },
          createElement(AdUnlockProvider, { enabled },
            createElement(AdUnlockButton, { variant: "pill", onUnlocked }),
            createElement(AdUnlockMessage),
            createElement(ArticleCard, { pick: lockedPick(20), unlocked: false }),
            createElement(ArticleCard, { pick: lockedPick(30), unlocked: false })))));
      });
      await flush();
    };
    const dialog = () => container.querySelector('[role="alertdialog"]');
    const confirm = () => dialog()!.querySelectorAll("button")[1] as HTMLButtonElement;
    const cancel = () => dialog()!.querySelectorAll("button")[0] as HTMLButtonElement;
    const card = (variantId: number) => container.querySelector(`a[href="/read?v=${variantId}"]`)!;
    const press = async (el: Element) => {
      await act(async () => {
        el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      });
      await flush();
    };

    gpt = fakeGpt();
    await mountShared(gpt);
    assert.equal(gpt.defined.length, 1, "pill and both locked cards share one rewarded slot");
    assert.equal(button().disabled, true, "the pill waits for the ad like the block button");
    assert.match(button().textContent!, /광고 불러오는 중/);

    // A locked card asks before anything plays; it cannot be confirmed until the ad is ready.
    assert.ok(card(20), "a locked card is clickable when an ad can unlock it");
    await press(card(20));
    assert.match(dialog()?.textContent ?? "", /광고를 보고 이 글을 읽을까요\?/);
    assert.equal(confirm().disabled, true);
    assert.match(confirm().textContent!, /광고 불러오는 중/);
    await act(async () => { gpt.emit("rewardedSlotReady"); });
    assert.equal(confirm().disabled, false);
    assert.equal(confirm().textContent, "광고 보기");
    assert.equal(button().disabled, false, "the pill is ready from the same slot");
    const getsBefore = gets;
    await press(cancel());
    assert.equal(dialog(), null);
    assert.equal(gpt.shown(), 0, "cancel shows nothing");
    assert.equal(gets, getsBefore, "and asks the server for nothing");

    // Consent → ad → granted → redeemed → that article opens; the feed is not refreshed for it.
    const unlockedBefore = unlocked;
    await press(card(20));
    await press(confirm());
    assert.equal(dialog(), null, "the dialog closes before the ad covers the page");
    assert.equal(gpt.shown(), 1);
    await act(async () => { gpt.emit("rewardedSlotGranted"); });
    assert.deepEqual(posts.map((p) => p.body), [{ nonce: `nonce-${gets}` }]);
    await act(async () => { gpt.emit("rewardedSlotClosed"); });
    await answerPost(Response.json({ quota: {} }));
    await flush();
    assert.deepEqual(pushes, ["/read?v=20"]);
    assert.equal(unlocked, unlockedBefore);

    // Closed early from a card: nothing is redeemed, that card says why, one fresh slot for the screen.
    gpt = fakeGpt();
    await mountShared(gpt);
    await act(async () => { gpt.emit("rewardedSlotReady"); });
    await press(card(30));
    await press(confirm());
    await act(async () => { gpt.emit("rewardedSlotClosed"); });
    await flush();
    assert.equal(posts.length, 0);
    assert.deepEqual(pushes, ["/read?v=20"]);
    assert.match(card(30).textContent!, /광고를 끝까지 봐야 한 편 더 열려요/);
    assert.doesNotMatch(card(20).textContent!, /광고를 끝까지/, "only the card that was pressed explains");
    assert.equal(gpt.defined.length, 2);

    // The pill plays the same fresh slot and refreshes the feed instead of navigating.
    await act(async () => { gpt.emit("rewardedSlotReady"); });
    await press(button());
    await act(async () => { gpt.emit("rewardedSlotGranted"); });
    await act(async () => { gpt.emit("rewardedSlotClosed"); });
    await answerPost(Response.json({ quota: {} }));
    await flush();
    assert.equal(unlocked, unlockedBefore + 1);
    assert.deepEqual(pushes, ["/read?v=20"]);

    // No fill seen from the dialog: confirm turns into a retry and the dialog stays.
    gpt = fakeGpt();
    await mountShared(gpt);
    await act(async () => { gpt.emit("slotRenderEnded", { isEmpty: true }); });
    await flush();
    await press(card(20));
    assert.match(dialog()!.textContent!, /지금은 보여줄 광고가 없어요/);
    assert.match(confirm().textContent!, /광고 다시 불러오기/);
    await press(confirm());
    assert.ok(dialog(), "retrying keeps the question open");
    assert.equal(gpt.defined.length, 2);
    assert.equal(confirm().disabled, true);

    // No ad to offer (cap reached): no pill, cards stay plain, GPT is never touched.
    gpt = fakeGpt();
    await mountShared(gpt, false);
    assert.equal(gpt.defined.length, 0);
    assert.equal(container.querySelector("button"), null);
    assert.equal(container.querySelector("a"), null);
    assert.match(text(), /오늘의 무료 1편을 다 읽었어요/);
    assert.doesNotMatch(text(), /광고/);

    // The home page: the pill sits in the filter row, nothing is left at the bottom, one slot only.
    gpt = fakeGpt();
    Object.defineProperty(window, "googletag", { configurable: true, writable: true, value: gpt.googletag });
    await act(async () => { root.render(null); });
    await act(async () => { root.render(withRouter(createElement(TodayPage, { key: "home-ad" }))); });
    await flush();
    await flush();
    const filters = container.querySelector('nav[aria-label="콘텐츠 종류"]')!;
    assert.ok(filters);
    const adButtons = [...container.querySelectorAll("button")].filter((b) => /광고/.test(b.textContent ?? ""));
    assert.equal(adButtons.length, 1, "one ad button on the page");
    assert.equal(adButtons[0].parentElement, filters.parentElement, "it shares the filter row");
    assert.equal(gpt.defined.length, 1);
    assert.ok(card(20) && card(30), "both locked picks can start the ad");
    feedQuota = { remaining: 0, canRead: false, canUnlockWithAd: false };
    gpt = fakeGpt();
    Object.defineProperty(window, "googletag", { configurable: true, writable: true, value: gpt.googletag });
    await act(async () => { root.render(withRouter(createElement(TodayPage, { key: "home-capped" }))); });
    await flush();
    await flush();
    assert.equal([...container.querySelectorAll("button")].filter((b) => /광고/.test(b.textContent ?? "")).length, 0);
    assert.equal(container.querySelector('a[href="/read?v=20"]'), null);
    assert.equal(gpt.defined.length, 0);

    // Library: no ready within the time limit → no_fill; abort → aborted. Both clean up.
    gpt = fakeGpt();
    Object.defineProperty(window, "googletag", { configurable: true, writable: true, value: gpt.googletag });
    assert.deepEqual(await prepareRewardedAd(DEMO_REWARDED_UNIT, { timeoutMs: 20 }), { status: "no_fill" });
    assert.equal(gpt.destroyed.length, 1);
    const early = new AbortController();
    const beforeSlot = prepareRewardedAd(DEMO_REWARDED_UNIT, { signal: early.signal });
    early.abort();
    assert.deepEqual(await beforeSlot, { status: "aborted" });
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(gpt.defined.length, 1, "aborted before GPT ran: no slot is ever defined");
    const late = new AbortController();
    const afterSlot = prepareRewardedAd(DEMO_REWARDED_UNIT, { signal: late.signal });
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(gpt.defined.length, 2);
    late.abort();
    assert.deepEqual(await afterSlot, { status: "aborted" });
    assert.equal(gpt.destroyed.length, 2, "aborted after the slot exists: it is destroyed");
    assert.equal(gpt.listenerCount(), 0);

    // No unit configured: today's stub (no GPT at all) keeps working until real units exist.
    setUnit(false);
    const unlockedBeforeStub = unlocked;
    gpt = fakeGpt();
    await mount(gpt);
    assert.equal(gpt.defined.length, 0, "stub never touches GPT");
    assert.equal(button().disabled, false);
    assert.match(button().textContent!, /광고 보고 한 편 더 읽기/);
    await click();
    await act(async () => { await new Promise((r) => setTimeout(r, 1300)); });
    assert.deepEqual(posts.map((p) => p.body), [{ nonce: `nonce-${gets}` }]);
    await answerPost(Response.json({ quota: {} }));
    await flush();
    assert.equal(unlocked, unlockedBeforeStub + 1);
  } finally {
    globalThis.fetch = originalFetch;
    await act(async () => { root.unmount(); });
  }
  console.log("Ad unlock: demo unit, ready/granted/closed flow, early close, cap, unsupported, no fill, blocked, unmount, one shared slot for the filter-row pill and locked cards (consent, open on reward, early close, retry, capped), home filter row, timeout/abort and stub fallback passed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
