/** 홈의 '아티클' 탭: 눌렀을 때만 부르기, 구간 순서, 더 보기, 분야 바꾸기, 늦은 응답, 실패, 잠금. 외부 요청 없음. */
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

import type { TodayPick } from "../lib/feed";

async function main() {
  const dom = new JSDOM('<div id="root"></div>', { url: "https://archive-ui.invalid/" });
  for (const [key, value] of Object.entries({ window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    self: dom.window, HTMLElement: dom.window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true, BroadcastChannel: undefined })) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://archive-auth.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-key", NEXT_PUBLIC_API_BASE: "" });
  dom.window.localStorage.setItem("artice-auth", JSON.stringify({ access_token: "test-token", refresh_token: "r", token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "archive-user", is_anonymous: false } }));

  const domain = (id: number, slug: string, name: string) => ({ id, slug, name_ko: name, name_en: null, rss_topic: null, active: true });
  const domains = [domain(1, "cloud", "클라우드"), domain(2, "infra", "인프라"), domain(3, "data", "데이터")];
  const pick = (articleId: number, domainId: number, progressStatus: TodayPick["progressStatus"] = null): TodayPick => ({
    variantId: articleId * 10, articleId, domain: domains.find((d) => d.id === domainId)!, level: 2, title: `글 ${articleId}`,
    summary: "요약", readingMinutes: 3, sourceName: "publisher.invalid", imageUrl: null, publishedAt: "2026-11-20T00:00:00+00:00",
    progressStatus, completedNotSaved: progressStatus === "completed" });

  let canRead = true;
  const archiveCalls: URLSearchParams[] = [];
  const pending: Array<(response: Response) => void> = [];
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input), dom.window.location.origin);
    if (url.pathname === "/api/feed") {
      return Response.json({ status: "ok", picks: [], originals: [], domains, selectedDomainIds: [2, 3],
        quota: { remaining: canRead ? 1 : 0, canRead, canUnlockWithAd: false } });
    }
    assert.equal(url.pathname, "/api/articles");
    archiveCalls.push(url.searchParams);
    return new Promise<Response>((resolve) => pending.push(resolve));
  };

  const { createRoot } = await import("react-dom/client");
  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { default: TodayPage } = await import("../app/(tabs)/page");
  const { createClient } = await import("../lib/supabase/client");
  const router = { back() {}, forward() {}, refresh() {}, hmrRefresh() {}, push() {}, replace() {}, prefetch() {}, bfcacheId: "test" };
  const container = dom.window.document.getElementById("root")!;
  const root = createRoot(container);
  const text = () => container.textContent ?? "";
  const render = async (key: string) => {
    await act(async () => { root.render(createElement(AppRouterContext.Provider, { value: router }, createElement(TodayPage, { key }))); });
  };
  const click = async (label: string) => {
    const button = [...container.querySelectorAll("button")].find((b) => b.textContent === label);
    assert.ok(button, `button ${label}`);
    await act(async () => { button.click(); });
  };
  const answer = async (body: unknown, status = 200) => {
    await act(async () => { pending.shift()!(Response.json(body, { status })); });
  };
  const choose = async (value: string) => {
    const select = container.querySelector<HTMLSelectElement>("select")!;
    await act(async () => { select.value = value; select.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  };
  // 구간 제목만(카드 제목도 h3라서 구간 바로 아래 것만 본다).
  const headings = () => [...container.querySelectorAll('section[aria-label="아티클 전체"] > div > h3')].map((h) => h.textContent);

  try {
    await render("first");
    assert.match(text(), /오늘 1편 남음/);
    assert.equal(archiveCalls.length, 0, "the home page does not load the archive until the tab is opened");

    await click("아티클");
    assert.equal(archiveCalls.length, 1);
    assert.equal(archiveCalls[0].get("domain"), "all");
    assert.equal(archiveCalls[0].get("cursor"), null);
    assert.match(text(), /아티클을 불러오고 있어요/);
    await answer({ status: "ok", items: [pick(1, 2, "started"), pick(2, 3), pick(3, 2)], nextCursor: "c1" });
    assert.deepEqual(headings(), ["이어 읽기", "안 읽은 글"]);
    assert.match(text(), /읽는 중 · 이어 읽기/);

    await click("더 보기");
    assert.equal(archiveCalls[1].get("cursor"), "c1");
    assert.equal(archiveCalls[1].get("domain"), "all");
    assert.match(text(), /불러오는 중…/);
    await answer({ status: "ok", items: [pick(3, 2), pick(4, 3), pick(5, 2, "saved")], nextCursor: null });
    assert.deepEqual(headings(), ["이어 읽기", "안 읽은 글", "다 읽은 글"]);
    assert.equal(container.querySelectorAll("li").length, 5, "a repeated article from the next page is not shown twice");
    assert.match(text(), /콘에 쌓은 글 · 다시 읽기/);
    assert.ok(![...container.querySelectorAll("button")].some((b) => b.textContent === "더 보기"), "no more button at the end");
    assert.ok(container.querySelector('a[href="/read?v=50"]'), "saved articles reopen in the reader");

    // 분야를 바꾸면 처음부터 다시 받고, 앞 분야의 늦은 응답은 무시한다.
    const options = [...container.querySelectorAll("option")].map((o) => o.textContent);
    assert.deepEqual(options, ["내 분야 전체", "인프라", "데이터"], "only the picked domains are offered");
    await choose("3");
    assert.equal(archiveCalls[2].get("domain"), "3");
    assert.match(text(), /아티클을 불러오고 있어요/);
    await choose("2");
    assert.equal(archiveCalls[3].get("domain"), "2");
    await act(async () => { pending[1](Response.json({ status: "ok", items: [pick(9, 2)], nextCursor: null })); });
    await act(async () => { pending[0](Response.json({ status: "ok", items: [pick(8, 3)], nextCursor: null })); });
    pending.length = 0;
    assert.match(text(), /글 9/);
    assert.doesNotMatch(text(), /글 8/, "a late response for the previous domain is ignored");

    // 실패하면 다시 시도할 수 있다. 첫 페이지와 더 보기 둘 다(기억한 목록이 없는 분야로).
    await choose("3");
    await answer({ error: "vendor detail" }, 503);
    assert.match(text(), /아티클을 불러오지 못했어요/);
    assert.doesNotMatch(text(), /vendor detail/);
    await click("다시 시도");
    await answer({ status: "ok", items: [pick(2, 3)], nextCursor: "c2" });
    await click("더 보기");
    await answer({ error: "x" }, 503);
    assert.match(text(), /더 불러오지 못했어요/);
    assert.match(text(), /글 2/, "the loaded page stays on screen after a failed load-more");
    await click("다시 시도");
    assert.equal(archiveCalls.at(-1)!.get("cursor"), "c2");
    assert.equal(archiveCalls.at(-1)!.get("domain"), "3");
    await answer({ status: "ok", items: [pick(6, 3)], nextCursor: null });

    // 기초 탭에 갔다 오면 고른 분야와 받아 둔 목록이 바로 보이고, 같은 깊이까지 새로 받아 바꾼다.
    await click("기초");
    const beforeReturn = archiveCalls.length;
    await click("아티클");
    assert.equal(container.querySelector("select")!.value, "3", "the picked domain is kept");
    assert.match(text(), /글 2/);
    assert.match(text(), /글 6/, "the loaded-more items are kept too");
    assert.doesNotMatch(text(), /불러오고 있어요/);
    assert.equal(archiveCalls.length, beforeReturn + 1);
    assert.equal(archiveCalls.at(-1)!.get("cursor"), null, "the refresh starts from the first page");
    await answer({ status: "ok", items: [pick(2, 3, "started")], nextCursor: "c3" });
    assert.equal(archiveCalls.length, beforeReturn + 2, "it refreshes down to the remembered depth");
    assert.equal(archiveCalls.at(-1)!.get("cursor"), "c3");
    assert.match(text(), /글 6/, "the remembered list stays until the refresh finishes");
    await answer({ status: "ok", items: [pick(7, 3)], nextCursor: null });
    assert.deepEqual(headings(), ["이어 읽기", "안 읽은 글"], "an article read in the meantime moves to its section");
    assert.match(text(), /글 7/);
    assert.doesNotMatch(text(), /글 6/);

    // 새로 받다 실패하면 기억한 목록을 그대로 두고 다시 시도할 수 있다.
    await click("기초");
    await click("아티클");
    await answer({ error: "x" }, 503);
    assert.match(text(), /새 목록을 불러오지 못했어요/);
    assert.match(text(), /글 7/);
    await click("다시 시도");
    await answer({ status: "ok", items: [pick(2, 3, "started"), pick(7, 3)], nextCursor: null });
    assert.doesNotMatch(text(), /불러오지 못했어요/);

    // 다른 계정에는 기억한 분야·목록을 쓰지 않는다.
    dom.window.localStorage.setItem("artice-auth", JSON.stringify({ access_token: "test-token", refresh_token: "r", token_type: "bearer",
      expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "other-user", is_anonymous: false } }));
    await render("other-account");
    await click("아티클");
    assert.equal(container.querySelector("select")!.value, "all", "another account starts from all domains");
    assert.match(text(), /아티클을 불러오고 있어요/);
    assert.doesNotMatch(text(), /글 7/);
    assert.equal(archiveCalls.at(-1)!.get("domain"), "all");
    await answer({ status: "ok", items: [pick(8, 2)], nextCursor: null });
    assert.match(text(), /글 8/);

    // 오늘 횟수를 다 쓰면 안 읽은 글은 잠기고, 이어 읽기·다 읽은 글은 그대로 열린다.
    canRead = false;
    await render("locked");
    await click("아티클");
    await answer({ status: "ok", items: [pick(1, 2, "started"), pick(2, 3), pick(5, 2, "saved")], nextCursor: null });
    assert.match(text(), /오늘의 무료 1편을 다 읽었어요/);
    assert.ok(!container.querySelector('a[href="/read?v=20"]'), "unread article is locked");
    assert.ok(container.querySelector('a[href="/read?v=10"]'), "resumable article stays open");
    assert.ok(container.querySelector('a[href="/read?v=50"]'), "saved article stays open");

    console.log("Article archive UI: lazy load, section order, load more with de-duplication, domain switch with stale responses, retries, remembered list and domain across tab switches, refresh to depth, account isolation and quota lock passed.");
  } finally {
    await act(async () => { root.unmount(); });
    await createClient().auth.stopAutoRefresh();
    dom.window.close();
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
