"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ArticleCard } from "@/components/ArticleCard";
import { apiJson } from "@/lib/client-api";
import type { TodayPick } from "@/lib/feed";
import type { DomainRow } from "@/lib/supabase/types";

/**
 * 홈의 '아티클' 탭 — 고른 분야의 외부 아티클 전부(`/api/articles`).
 *
 * 탭을 눌렀을 때만 불러온다. 서버가 이어 읽기 → 안 읽은 글(최신순, 과거 포함) →
 * 다 읽은 글 순으로 20편씩 내려 주고, 여기서는 그 순서대로 구간 제목만 붙인다.
 * 횟수를 다 쓰면 안 읽은 글은 ArticleCard가 잠금으로 그린다. 게이트는 리더 진입에 있다.
 */

type Page = { status: "ok"; items: TodayPick[]; nextCursor: string | null } | { status: "onboarding" };

const SECTIONS = [
  { key: "resume", label: "이어 읽기" },
  { key: "unread", label: "안 읽은 글" },
  { key: "saved", label: "다 읽은 글" },
] as const;

function sectionOf(pick: TodayPick): (typeof SECTIONS)[number]["key"] {
  if (pick.progressStatus === "saved") return "saved";
  if (pick.progressStatus === "started" || pick.progressStatus === "completed") return "resume";
  return "unread";
}

export function ArticleArchive({ domains, selectedDomainIds, unlocked }: {
  domains: DomainRow[]; selectedDomainIds: number[]; unlocked: boolean;
}) {
  const mine = domains.filter((domain) => selectedDomainIds.includes(domain.id));
  const [choice, setChoice] = useState("all");
  const [items, setItems] = useState<TodayPick[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const request = useRef(0);

  // 상태는 응답이 온 뒤에만 바꾼다. 화면을 비우는 일은 누른 쪽(분야 변경·다시 시도)이 한다.
  const fetchPage = useCallback((cursor: string | null) => {
    const id = ++request.current;
    const query = new URLSearchParams({ domain: choice });
    if (cursor) query.set("cursor", cursor);
    apiJson<Page>(`/api/articles?${query}`)
      .then((page) => {
        if (id !== request.current) return;
        if (page.status !== "ok") { setError(true); return; }
        setItems((previous) => {
          const base = cursor ? previous ?? [] : [];
          const seen = new Set(base.map((pick) => pick.articleId));
          return [...base, ...page.items.filter((pick) => !seen.has(pick.articleId))];
        });
        setNextCursor(page.nextCursor);
      })
      .catch(() => { if (id === request.current) setError(true); })
      .finally(() => { if (id === request.current) setLoadingMore(false); });
  }, [choice]);
  /** 떠난 화면·앞 분야의 응답이 늦게 와도 반영하지 않게 번호를 올린다. */
  const dropPending = useCallback(() => { request.current++; }, []);

  useEffect(() => {
    fetchPage(null);
    return dropPending;
  }, [fetchPage, dropPending]);

  const changeDomain = (next: string) => {
    setItems(null);
    setNextCursor(null);
    setError(false);
    setLoadingMore(false);
    setChoice(next);
  };
  const retryFirst = () => { setError(false); fetchPage(null); };
  const loadMore = () => {
    if (!nextCursor) return;
    setError(false);
    setLoadingMore(true);
    fetchPage(nextCursor);
  };

  return (
    <section aria-label="아티클 전체">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-stone-900">지금까지 올라온 아티클</h2>
          <p className="mt-1 text-xs leading-relaxed text-stone-500">안 읽은 글부터 최신순으로 보여 드려요. 최근 글을 다 읽으면 지난 글이 이어져요.</p>
        </div>
        {mine.length > 1 && (
          <label className="text-xs text-stone-600">분야
            <select value={choice} onChange={(event) => changeDomain(event.target.value)}
              className="ml-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800">
              <option value="all">내 분야 전체</option>
              {mine.map((domain) => <option key={domain.id} value={String(domain.id)}>{domain.name_ko}</option>)}
            </select>
          </label>
        )}
      </div>

      {items === null ? (
        error ? (
          <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center">
            <p className="text-sm text-stone-600">아티클을 불러오지 못했어요.</p>
            <button type="button" onClick={retryFirst} className="mt-2 text-sm font-medium text-stone-700 underline">다시 시도</button>
          </div>
        ) : (
          <p role="status" className="py-6 text-center text-sm text-stone-500">아티클을 불러오고 있어요…</p>
        )
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-600">
          이 분야에는 아직 올라온 아티클이 없어요.
        </p>
      ) : (
        SECTIONS.map((section) => {
          const list = items.filter((pick) => sectionOf(pick) === section.key);
          if (list.length === 0) return null;
          return (
            <div key={section.key} className="mb-6">
              <h3 className="mb-2 text-sm font-semibold text-stone-700">{section.label}</h3>
              <ul className="space-y-3">
                {list.map((pick) => <li key={pick.articleId}><ArticleCard pick={pick} unlocked={unlocked} /></li>)}
              </ul>
            </div>
          );
        })
      )}

      {items !== null && (nextCursor || error) && (
        <div className="mt-2 text-center">
          {error ? (
            <p className="text-sm text-stone-600">
              더 불러오지 못했어요 · <button type="button" onClick={loadMore} className="font-medium underline">다시 시도</button>
            </p>
          ) : (
            <button type="button" onClick={loadMore} disabled={loadingMore}
              className="rounded-full bg-white px-5 py-2 text-sm font-medium text-stone-700 shadow-sm hover:bg-stone-100 disabled:opacity-60">
              {loadingMore ? "불러오는 중…" : "더 보기"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
