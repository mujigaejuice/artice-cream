/** /api/credits 묶기: 같은 순간은 한 번, 구매·장착 알림 뒤와 1초 뒤는 새로, 끝나면 새로. 네트워크 없음. */
import assert from "node:assert/strict";

async function main() {
  const target = new EventTarget();
  Object.defineProperty(globalThis, "window", { configurable: true, value: Object.assign(target, {
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    Event,
  }) });
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://credits-client.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test", NEXT_PUBLIC_API_BASE: "" });

  let calls = 0;
  const held: Array<() => void> = [];
  globalThis.fetch = async (input) => {
    assert.equal(String(input), "/api/credits");
    const n = ++calls;
    return new Promise<Response>((resolve) => held.push(() => resolve(Response.json({ userId: "me", balance: n }))));
  };
  const releaseAll = async () => { while (held.length) held.shift()!(); await new Promise((r) => setTimeout(r, 0)); };

  const { fetchCreditSnapshot } = await import("../lib/credits-client");
  const { CREDITS_CHANGED_EVENT } = await import("../lib/cosmetics");
  const { MUSIC_EQUIPPED_EVENT } = await import("../lib/shop-music");
  const { createClient } = await import("../lib/supabase/client");
  // getSession을 거친 뒤에 fetch가 나가므로 한 틱씩 기다린다.
  const tick = () => new Promise((r) => setTimeout(r, 0));

  try {
    const a = fetchCreditSnapshot();
    const b = fetchCreditSnapshot();
    await tick();
    assert.equal(calls, 1, "calls at the same moment share one request");
    await releaseAll();
    assert.deepEqual(await a, await b);

    fetchCreditSnapshot(); await tick();
    assert.equal(calls, 2, "a finished request is not reused");

    for (const event of [CREDITS_CHANGED_EVENT, MUSIC_EQUIPPED_EVENT]) {
      const before: number = calls;
      window.dispatchEvent(new Event(event));
      const after = fetchCreditSnapshot(); await tick();
      assert.equal(calls, before + 1, `${event} starts a fresh request instead of joining the old one`);
      void after;
    }
    await releaseAll();

    const realNow = Date.now;
    let now = realNow();
    Date.now = () => now;
    try {
      fetchCreditSnapshot(); await tick();
      const before = calls;
      now += 1500;
      fetchCreditSnapshot(); await tick();
      assert.equal(calls, before + 1, "a slow request older than a second is not joined");
    } finally { Date.now = realNow; }
    await releaseAll();

    console.log("Credits client: same-moment sharing, no reuse after settle, purchase/equip invalidation and join window passed.");
  } finally {
    await createClient().auth.stopAutoRefresh();
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
