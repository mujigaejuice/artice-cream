/** 아티클 탭 목록: 순서·이어 받기·권한·수준·커서·라우트. 외부 요청 없음(PostgREST를 흉내 낸다). */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

import type { SourceRights } from "../lib/content-rights";
import type { TodayPick } from "../lib/feed";
import type { DomainRow } from "../lib/supabase/types";

const userId = "22222222-2222-4222-8222-222222222222";
const past = new Date(Date.now() - 60_000).toISOString();
const source = (id: string, publish: boolean) => ({ source: id, rights_status: "permitted", evidence_url: `https://${id}.invalid/license`,
  reviewed_at: past, expires_at: null, allow_collect: true, allow_process: true, allow_publish: publish });
const sources = [source("publisher", true), source("closed", false)];
const domain = (id: number, slug: string): DomainRow => ({ id, slug, name_ko: slug, name_en: null, rss_topic: null, active: true });
const allDomains = [domain(1, "cloud"), domain(2, "infra"), domain(3, "data"), domain(4, "cs"), domain(5, "dl"), domain(8, "security")];
const [infra, data] = [allDomains[1], allDomains[2]];
const levels = new Map([[2, 3], [3, 1]]);

type Article = { id: number; domain_id: number; source: string; status: string; content_kind: string; source_url: string;
  published_at: string | null; rights_status: string; rights_evidence_url: string; rights_reviewed_at: string; rights_expires_at: null;
  rights_attribution: Record<string, string> | null; original_key: null; editorial_status: null; reference_links: unknown[];
  article_variants: { id: number; level: number; title: string; summary: string; reading_minutes: number }[] };

/** 게시일이 같은 글, 게시일이 없는 글, 권한 없는 출처, 수준 버전이 빠진 글을 섞는다. */
const articles: Article[] = Array.from({ length: 90 }, (_, index) => {
  const id = index + 1;
  return {
    id, domain_id: [2, 3, 8][id % 3], source: id % 11 === 0 ? "closed" : "publisher", status: "ready", content_kind: "external",
    source_url: `https://publisher.invalid/${id}`,
    published_at: id % 7 === 0 ? null : `2026-11-${String(1 + (id % 20)).padStart(2, "0")}T00:00:00+00:00`,
    rights_status: "permitted", rights_evidence_url: "https://publisher.invalid/license", rights_reviewed_at: past, rights_expires_at: null,
    rights_attribution: id % 17 === 0 ? null : { author: "A", originalTitle: `O${id}`, licenseLabel: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/", changes: "Adapted", notices: "" },
    original_key: null, editorial_status: null, reference_links: [],
    article_variants: (id % 13 === 0 ? [2] : [1, 2, 3]).map((level) => ({ id: id * 10 + level, level, title: `T${id}L${level}`,
      summary: "S", reading_minutes: 3 })),
  };
});
const visible = (article: Article) => [2, 3].includes(article.domain_id) && article.source === "publisher" && article.rights_attribution !== null;

type Progress = { article_id: number; variant_id: number; status: string; started_at: string; completed_at: string | null;
  saved_at: string | null; article_variants: (Article["article_variants"][number] & { articles: Omit<Article, "article_variants"> }) | null };
const progressFor = (articleId: number, status: string, minute: number, level = 2): Progress => {
  const { article_variants: variants, ...article } = articles[articleId - 1];
  const variant = variants.find((v) => v.level === level) ?? variants[0];
  const at = `2026-11-20T10:${String(minute).padStart(2, "0")}:00+00:00`;
  return { article_id: articleId, variant_id: variant.id, status, started_at: at,
    completed_at: status === "started" ? null : at, saved_at: status === "saved" ? at : null, article_variants: { ...variant, articles: article } };
};

let progress: Progress[] = [];
let failArticles = false;
let failProgress = false;
let articleQueries = 0;

function handleArticles(url: URL): Response {
  articleQueries++;
  if (failArticles) return Response.json({ message: "vendor detail" }, { status: 503 });
  const params = url.searchParams;
  assert.equal(params.get("status"), "eq.ready");
  assert.equal(params.get("content_kind"), "eq.external");
  assert.equal(params.get("rights_status"), "eq.permitted");
  assert.equal(params.get("order"), "published_at.desc.nullslast,id.desc");
  const domainIds = params.get("domain_id")!.replace(/^in\.\(|\)$/g, "").split(",").map(Number);
  let rows = articles.filter((article) => domainIds.includes(article.domain_id));
  const or = params.get("or");
  if (or) {
    const match = or.match(/^\(published_at\.lt\."([^"]+)",and\(published_at\.eq\."([^"]+)",id\.lt\.(\d+)\),published_at\.is\.null\)$/);
    assert.ok(match, `unexpected keyset filter ${or}`);
    assert.equal(match[1], match[2]);
    const [at, id] = [match[1], Number(match[3])];
    rows = rows.filter((a) => a.published_at === null || a.published_at < at || (a.published_at === at && a.id < id));
  } else if (params.get("published_at") === "is.null") {
    const id = Number(params.get("id")!.replace("lt.", ""));
    rows = rows.filter((a) => a.published_at === null && a.id < id);
  }
  rows.sort((a, b) => (a.published_at === b.published_at ? 0 : a.published_at === null ? 1 : b.published_at === null ? -1
    : b.published_at.localeCompare(a.published_at)) || b.id - a.id);
  return Response.json(rows.slice(0, Number(params.get("limit"))));
}

async function main() {
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://archive.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
    SUPABASE_SERVICE_ROLE_KEY: "test" });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    assert.equal(url.origin, "https://archive.invalid");
    if (url.pathname === "/auth/v1/user") return Response.json({ id: userId, is_anonymous: false });
    const table = url.pathname.split("/").pop();
    if (table === "content_source_rights") return Response.json(sources);
    if (table === "domains") return Response.json(allDomains);
    if (table === "user_domain_levels") return Response.json([...levels].map(([domain_id, level]) => ({ domain_id, level })));
    if (table === "user_article_progress") {
      assert.equal(url.searchParams.get("user_id"), `eq.${userId}`);
      if (failProgress) return Response.json({ message: "progress unavailable" }, { status: 400 });
      return Response.json(progress);
    }
    if (table === "articles") return handleArticles(url);
    throw new Error(`unexpected request ${url.pathname}`);
  };
  try {
    const { getArticleArchive, decodeArchiveCursor, encodeArchiveCursor, ARCHIVE_PAGE_SIZE } = await import("../lib/article-archive");
    const client = createClient("https://archive.invalid", "test", { auth: { persistSession: false, autoRefreshToken: false } });
    const rights = new Map(sources.map((s) => [s.source, s as SourceRights]));
    const page = (cursor: string | null, domains = [infra, data]) =>
      getArticleArchive(client, userId, domains, levels, { cursor: cursor === null ? null : decodeArchiveCursor(cursor) as never, sources: rights });
    async function everything(domains = [infra, data]) {
      const seen: TodayPick[][] = [];
      let cursor: string | null = null;
      do { const next = await page(cursor, domains); seen.push(next.items); cursor = next.nextCursor; } while (cursor && seen.length < 50);
      return seen;
    }

    // 이어 읽기(진행 순서) → 안 읽은 글(게시일 최신순, 없는 건 뒤, 같으면 id 역순) → 다 읽은 글(최근 쌓은 순).
    const savedIds = [2, 3, 5, 6, 8, 9, 12, 14, 15, 18, 20, 21, 24, 26, 27, 29, 30, 32, 33, 35, 36, 38, 39];
    // 분야는 id % 3 → 0: 인프라(수준 3), 1: 데이터(수준 1), 2: 보안(고르지 않음).
    progress = [
      progressFor(42, "started", 59),
      progressFor(43, "completed", 58),
      progressFor(45, "started", 57, 1), // 다른 수준으로 열었던 글은 그 버전 그대로 이어 읽는다
      progressFor(47, "started", 56),    // 보안 — 고르지 않은 분야
      progressFor(33, "saved", 0),       // closed 출처 → 다 읽은 글에서도 빠진다
      ...savedIds.filter((id) => id !== 33).map((id, i) => progressFor(id, "saved", 1 + i)),
    ];
    const interacted = new Set(progress.map((p) => p.article_id));
    const unreadIds = articles.filter((a) => visible(a) && !interacted.has(a.id))
      .sort((a, b) => (a.published_at === b.published_at ? 0 : a.published_at === null ? 1 : b.published_at === null ? -1
        : b.published_at.localeCompare(a.published_at)) || b.id - a.id).map((a) => a.id);
    const savedOrder = progress.filter((p) => p.status === "saved" && visible(articles[p.article_id - 1]))
      .sort((a, b) => b.saved_at!.localeCompare(a.saved_at!)).map((p) => p.article_id);

    articleQueries = 0;
    const pages = await everything();
    const flat = pages.flat();
    assert.deepEqual(flat.map((p) => p.articleId), [42, 43, 45, ...unreadIds, ...savedOrder], "resumable → unread newest-first → saved");
    assert.equal(new Set(flat.map((p) => p.articleId)).size, flat.length, "no article appears twice across pages");
    assert.equal(pages[0].length, 3 + ARCHIVE_PAGE_SIZE, "first page carries resumable work plus a full page");
    assert.ok(pages.length >= 3, "the fixture spans several pages");
    const boundary = pages.find((items) => items.some((p) => p.progressStatus === null) && items.some((p) => p.progressStatus === "saved"));
    assert.ok(boundary, "the page where unread runs out is topped up with saved articles");
    assert.ok(pages.slice(1, -1).every((items) => items.length === ARCHIVE_PAGE_SIZE), "middle pages are full");
    assert.ok(unreadIds.some((id) => articles[id - 1].published_at === null), "the fixture includes undated articles");
    assert.equal(flat.find((p) => p.articleId === 43)!.completedNotSaved, true, "quiz-only work goes to the result screen");
    assert.equal(flat.find((p) => p.articleId === 42)!.progressStatus, "started");
    assert.equal(flat.find((p) => p.articleId === 45)!.variantId, 451, "resume the variant that was opened");
    assert.ok(flat.every((p) => p.domain.id !== 8), "unselected domains stay out");
    assert.ok(!flat.some((p) => [11, 17, 22, 33, 34].includes(p.articleId)), "closed sources and missing attribution stay out");
    for (const pick of flat.filter((p) => p.progressStatus === null)) {
      const want = levels.get(pick.domain.id)!;
      const article = articles[pick.articleId - 1];
      const expected = article.article_variants.find((v) => v.level === want) ?? article.article_variants[0];
      assert.equal(pick.variantId, expected.id, `article ${pick.articleId} uses the user's level, or the nearest one`);
    }
    assert.equal(flat.find((p) => p.articleId === 27)!.variantId, 272, "a saved article keeps the variant that was read");
    assert.equal(flat.find((p) => p.articleId === 27)!.progressStatus, "saved");
    assert.ok(articleQueries <= pages.length * 3, "each page scans a bounded number of batches");

    // 한 분야만: 그 분야 글만, 같은 규칙으로.
    const onlyData = (await everything([data])).flat();
    assert.ok(onlyData.length > 0 && onlyData.every((p) => p.domain.id === 3));
    assert.deepEqual(onlyData.filter((p) => p.progressStatus === null).map((p) => p.articleId),
      unreadIds.filter((id) => articles[id - 1].domain_id === 3));

    // 안 읽은 글이 하나도 없으면 첫 페이지부터 다 읽은 글이 채운다.
    const readAll = articles.filter(visible).map((a, i) => progressFor(a.id, "saved", i % 60));
    progress = readAll;
    const first = await page(null);
    assert.equal(first.items.length, ARCHIVE_PAGE_SIZE);
    assert.ok(first.items.every((p) => p.progressStatus === "saved"));
    assert.deepEqual(decodeArchiveCursor(first.nextCursor), { phase: "saved", offset: ARCHIVE_PAGE_SIZE });

    // 권한 목록을 못 읽으면 닫힌 쪽으로, 진행 기록·목록 실패는 실패로.
    const closed = await getArticleArchive(client, userId, [infra], levels, { cursor: null, sources: new Map() });
    assert.deepEqual(closed, { items: [], nextCursor: null });
    failProgress = true;
    await assert.rejects(page(null), /읽은 기록/);
    failProgress = false; progress = [];
    failArticles = true;
    await assert.rejects(page(null), /아티클 목록/);
    failArticles = false;

    // 커서는 우리가 만든 모양만 받는다. 필터 문자열에 들어가므로.
    const unreadCursor = { phase: "unread", publishedAt: "2026-11-20T00:00:00.123456+00:00", id: 9 } as const;
    assert.deepEqual(decodeArchiveCursor(encodeArchiveCursor(unreadCursor)), unreadCursor, "microseconds survive the round trip");
    assert.deepEqual(decodeArchiveCursor(encodeArchiveCursor({ phase: "unread", publishedAt: null, id: 3 })), { phase: "unread", publishedAt: null, id: 3 });
    assert.equal(decodeArchiveCursor(null), null);
    const bad = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    for (const raw of ["not-base64!", bad("x"), bad({ phase: "unread", publishedAt: '2026-11-20T00:00:00Z",id.gt.0', id: 1 }),
      bad({ phase: "unread", publishedAt: null, id: -1 }), bad({ phase: "unread", publishedAt: null, id: 1.5 }),
      bad({ phase: "saved", offset: -1 }), bad({ phase: "other" })]) {
      assert.equal(decodeArchiveCursor(raw), "invalid", `rejects ${raw}`);
    }

    // 라우트: 로그인, 커서·분야 검사, 응답 헤더.
    const { GET } = await import("../app/api/articles/route");
    const call = (query: string, token = true) => GET(new Request(`https://app.invalid/api/articles${query}`,
      { headers: token ? { Authorization: "Bearer test-token" } : {} }));
    assert.equal((await call("", false)).status, 401);
    assert.equal((await call("?cursor=not-base64!")).status, 400);
    assert.equal((await call("?domain=8")).status, 400, "a domain the user did not pick is rejected");
    assert.equal((await call("?domain=x")).status, 400);
    const ok = await call("?domain=3");
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get("Cache-Control"), "no-store");
    assert.match(ok.headers.get("Server-Timing") ?? "", /auth;dur=.*base;dur=.*archive;dur=.*total;dur=/);
    const body = await ok.json() as { status: string; items: TodayPick[]; nextCursor: string | null };
    assert.equal(body.status, "ok");
    assert.ok(body.items.length > 0 && body.items.every((p) => p.domain.id === 3));
    failArticles = true;
    const failed = await call("");
    assert.equal(failed.status, 503);
    assert.doesNotMatch(await failed.text(), /vendor detail/, "vendor errors are not passed through");
    failArticles = false;

    console.log("Article archive: resumable → unread (dated, undated, ties) → saved order, keyset pages without gaps, domain filter, rights, levels, cursor validation and route checks passed.");
  } finally {
    globalThis.fetch = originalFetch;
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
