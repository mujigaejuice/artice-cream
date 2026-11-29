import type { SupabaseClient } from "@supabase/supabase-js";

import { ARTICLE_RIGHTS_COLUMNS, articleAllows, getSourceRights, type ArticleRights, type SourceRights } from "./content-rights";
import { hostLabel, type TodayPick } from "./feed";
import { clampLevel } from "./level";
import type { DomainRow } from "./supabase/types";

/**
 * 아티클 탭 — 고른 분야의 외부 아티클 전부.
 *
 * 순서는 이어 읽기(읽는 중·퀴즈만 푼 글) → 안 읽은 글(최신순, 기간 제한 없음) →
 * 다 읽은 글이다. 최근 글을 다 읽으면 그다음 과거 글이 자연스럽게 위로 올라온다.
 * 기초(Original)는 기초 탭에 있으므로 여기서는 뺀다.
 *
 * 사용자 스코프 클라이언트와 RLS로 조회한다. 분야·상태 조건과 게시일·id 비교가
 * 모두 leakproof 연산자라 권한 함수보다 먼저 인덱스로 걸러진다(2026-11-24 측정).
 * 진행 기록은 사용자당 수십 줄이라 한 번에 읽고, 안 읽은 글만 게시일 순으로 이어 받는다.
 */

export const ARCHIVE_PAGE_SIZE = 20;
/** 안 읽은 글을 찾으려고 한 번에 훑는 글 수. 읽은 글·권한 없는 글은 메모리에서 거른다. */
const SCAN_BATCH = 40;
/** 한 요청에서 훑는 최대 묶음 수. 넘으면 그때까지 찾은 글과 이어 받을 위치만 돌려준다. */
const MAX_SCANS = 10;

/**
 * 다음 페이지 위치. 안 읽은 글은 마지막으로 훑은 글의 (게시일, id) 뒤부터, 다 읽은 글은
 * 몇 번째부터인지로 이어 간다. 게시일이 없는 글은 맨 뒤에 id 역순으로 온다.
 */
export type ArchiveCursor =
  | { phase: "unread"; publishedAt: string | null; id: number }
  | { phase: "saved"; offset: number };

export type ArchivePage = { items: TodayPick[]; nextCursor: string | null };

/** DB가 돌려준 timestamptz 문자열 그대로만 받는다. 정밀도를 바꾸면 같은 시각 글을 건너뛴다. */
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;

export function encodeArchiveCursor(cursor: ArchiveCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

/** 없으면 null(첫 페이지), 모양이 틀리면 "invalid". 필터 문자열에 들어가므로 엄격하게 본다. */
export function decodeArchiveCursor(raw: string | null): ArchiveCursor | null | "invalid" {
  if (raw === null || raw === "") return null;
  try {
    const value: unknown = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (!value || typeof value !== "object") return "invalid";
    const cursor = value as Record<string, unknown>;
    if (cursor.phase === "unread") {
      const { publishedAt, id } = cursor;
      if (!Number.isSafeInteger(id) || (id as number) <= 0) return "invalid";
      if (publishedAt !== null && (typeof publishedAt !== "string" || !TIMESTAMP.test(publishedAt) ||
        !Number.isFinite(Date.parse(publishedAt)))) return "invalid";
      return { phase: "unread", publishedAt: publishedAt as string | null, id: id as number };
    }
    if (cursor.phase === "saved") {
      const { offset } = cursor;
      if (!Number.isSafeInteger(offset) || (offset as number) < 0) return "invalid";
      return { phase: "saved", offset: offset as number };
    }
    return "invalid";
  } catch {
    return "invalid";
  }
}

type VariantSummary = { id: number; level: number; title: string; summary: string | null; reading_minutes: number | null };

type ArticleRow = ArticleRights & {
  id: number;
  domain_id: number;
  source_url: string | null;
  published_at: string | null;
  article_variants: VariantSummary[];
};

type ProgressRow = {
  article_id: number;
  variant_id: number;
  status: "started" | "completed" | "saved";
  completed_at: string | null;
  saved_at: string | null;
  article_variants: (VariantSummary & {
    articles: (ArticleRights & { id: number; domain_id: number; source_url: string | null; published_at: string | null }) | null;
  }) | null;
};

/** 내 수준 버전을 고르고, 없으면 가장 가까운 수준으로 대신한다. 글 하나가 통째로 숨지 않게. */
function pickVariant(variants: VariantSummary[], level: number): VariantSummary | undefined {
  return [...variants].sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level) || a.level - b.level)[0];
}

export async function getArticleArchive(
  supabase: SupabaseClient,
  userId: string,
  domains: DomainRow[],
  levels: Map<number, number>,
  options: { cursor: ArchiveCursor | null; sources?: Map<string, SourceRights> },
): Promise<ArchivePage> {
  if (domains.length === 0) return { items: [], nextCursor: null };
  const [rights, { data: progressData, error: progressError }] = await Promise.all([
    options.sources ?? getSourceRights(supabase),
    supabase
      .from("user_article_progress")
      .select(
        `article_id, variant_id, status, completed_at, saved_at, article_variants(id, level, title, summary, reading_minutes, articles(id, domain_id, source_url, published_at, ${ARTICLE_RIGHTS_COLUMNS}))`,
      )
      .eq("user_id", userId)
      .order("started_at", { ascending: false }),
  ]);
  // 출처 권한을 못 읽으면 아무것도 보여 주지 않는다(권한 실패는 닫힌 쪽으로).
  if (rights.size === 0) return { items: [], nextCursor: null };
  if (progressError) throw new Error("읽은 기록을 불러오지 못했어요.");

  const byId = new Map(domains.map((domain) => [domain.id, domain]));
  const interacted = new Set<number>();
  const resumable: TodayPick[] = [];
  const saved: { pick: TodayPick; finishedAt: string }[] = [];

  for (const row of (progressData ?? []) as unknown as ProgressRow[]) {
    interacted.add(row.article_id);
    const variant = row.article_variants;
    const article = variant?.articles;
    if (!variant || !article || article.content_kind === "original" || !articleAllows(article, rights, "publish")) continue;
    const domain = byId.get(article.domain_id);
    if (!domain) continue;
    const pick: TodayPick = {
      variantId: row.variant_id,
      articleId: row.article_id,
      domain,
      level: variant.level,
      title: variant.title,
      summary: variant.summary,
      readingMinutes: variant.reading_minutes,
      sourceName: hostLabel(article.source_url),
      imageUrl: null,
      publishedAt: article.published_at,
      progressStatus: row.status,
      completedNotSaved: row.status === "completed",
    };
    if (row.status === "saved") saved.push({ pick, finishedAt: row.saved_at ?? row.completed_at ?? "" });
    else resumable.push(pick);
  }
  // 다 읽은 글은 최근에 쌓은 것부터.
  const savedPicks = saved
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt) || b.pick.articleId - a.pick.articleId)
    .map((entry) => entry.pick);

  const savedPage = (offset: number, count: number): ArchivePage => {
    const end = offset + count;
    return {
      items: savedPicks.slice(offset, end),
      nextCursor: end < savedPicks.length ? encodeArchiveCursor({ phase: "saved", offset: end }) : null,
    };
  };

  const cursor = options.cursor;
  if (cursor?.phase === "saved") return savedPage(cursor.offset, ARCHIVE_PAGE_SIZE);

  // 첫 페이지에는 이어 읽기가 먼저 온다. 수가 작아서 페이지 크기에 넣지 않는다.
  const items: TodayPick[] = cursor ? [] : [...resumable];
  const unread: TodayPick[] = [];
  let after: { publishedAt: string | null; id: number } | null = cursor ?? null;
  let exhausted = false;

  for (let scan = 0; scan < MAX_SCANS && unread.length < ARCHIVE_PAGE_SIZE && !exhausted; scan++) {
    let query = supabase
      .from("articles")
      .select(
        `id, domain_id, source_url, published_at, ${ARTICLE_RIGHTS_COLUMNS}, article_variants!inner(id, level, title, summary, reading_minutes)`,
      )
      .in("domain_id", domains.map((domain) => domain.id))
      .eq("status", "ready")
      .eq("content_kind", "external")
      .eq("rights_status", "permitted");
    if (after) {
      query = after.publishedAt === null
        ? query.is("published_at", null).lt("id", after.id)
        : query.or(`published_at.lt."${after.publishedAt}",and(published_at.eq."${after.publishedAt}",id.lt.${after.id}),published_at.is.null`);
    }
    const { data, error } = await query
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("id", { ascending: false })
      .limit(SCAN_BATCH);
    // 목록이 조용히 끝난 것처럼 보이면 안 된다. 실패는 실패로 올린다.
    if (error) throw new Error("아티클 목록을 불러오지 못했어요.");

    const rows = (data ?? []) as unknown as ArticleRow[];
    let consumed = 0;
    for (const row of rows) {
      consumed++;
      after = { publishedAt: row.published_at, id: row.id };
      const domain = byId.get(row.domain_id);
      if (!domain || interacted.has(row.id) || !articleAllows(row, rights, "publish")) continue;
      const variant = pickVariant(row.article_variants ?? [], clampLevel(levels.get(domain.id) ?? 2));
      if (!variant) continue;
      unread.push({
        variantId: variant.id,
        articleId: row.id,
        domain,
        level: variant.level,
        title: variant.title,
        summary: variant.summary,
        readingMinutes: variant.reading_minutes,
        sourceName: hostLabel(row.source_url),
        imageUrl: null,
        publishedAt: row.published_at,
        progressStatus: null,
        completedNotSaved: false,
      });
      if (unread.length === ARCHIVE_PAGE_SIZE) break;
    }
    if (rows.length < SCAN_BATCH && consumed === rows.length) exhausted = true;
  }

  items.push(...unread);
  if (!exhausted) {
    return { items, nextCursor: after ? encodeArchiveCursor({ phase: "unread", ...after }) : null };
  }
  // 안 읽은 글이 끝났으면 남은 자리를 다 읽은 글로 채운다.
  const rest = savedPage(0, ARCHIVE_PAGE_SIZE - unread.length);
  return { items: [...items, ...rest.items], nextCursor: rest.nextCursor };
}
