/**
 * Web rewarded ad (GPT) → existing nonce redemption. 광고.md §2.
 * GPT is a third-party script, so a fake `googletag` stands in for it; no network or browser session.
 */
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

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
  const { AdUnlockButton } = await import("../components/AdUnlockButton");
  const { DEMO_REWARDED_UNIT, prepareRewardedAd, rewardedAdUnit } = await import("../lib/ads");

  const container = document.getElementById("root")!;
  const root = createRoot(container);
  const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  const button = () => container.querySelector("button")!;
  const text = () => container.textContent ?? "";
  const click = async () => { await act(async () => { button().click(); }); await flush(); };

  // fetch: GET issues a nonce at once; POSTs wait until the test answers them.
  const originalFetch = globalThis.fetch;
  const posts: { body: unknown; resolve: (r: Response) => void }[] = [];
  let gets = 0;
  globalThis.fetch = async (input, init) => {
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
    assert.equal(unlocked, 2);
  } finally {
    globalThis.fetch = originalFetch;
    await act(async () => { root.unmount(); });
  }
  console.log("Ad unlock: demo unit, ready/granted/closed flow, early close, cap, unsupported, no fill, blocked, unmount, timeout/abort and stub fallback passed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
