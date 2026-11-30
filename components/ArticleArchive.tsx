"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ArticleCard } from "@/components/ArticleCard";
import { apiJson } from "@/lib/client-api";
import { dayKey } from "@/lib/day";
import type { TodayPick } from "@/lib/feed";
import { createClient } from "@/lib/supabase/client";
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

type Remembered = { items: TodayPick[]; nextCursor: string | null };

/**
 * 기초·전체 탭에 갔다 오면 이 화면이 새로 만들어진다. 그때 처음부터 다시 받지 않도록, 이미
 * 받은 목록과 "더 보기" 위치를 이 브라우저 탭의 메모리에 둔다. 키는 사용자 ID·날짜(KST)·분야라
 * 다른 계정이나 어제 목록은 쓰지 않는다. 마지막으로 고른 분야도 같은 사용자일 때만 이어 쓴다.
 */
const remembered = new Map<string, Remembered>();
let lastChoice: { userId: string; choice: string } | null = null;

const rememberKey = (userId: string | null, choice: string) => (userId ? `${userId}:${dayKey()}:${choice}` : null);

function merge(base: TodayPick[], more: TodayPick[]): TodayPick[] {
  const seen = new Set(base.map((pick) => pick.articleId));
  return [...base, ...more.filter((pick) => !seen.has(pick.articleId))];
}

async function fetchArchivePage(choice: string, cursor: string | null) {
  const query = new URLSearchParams({ domain: choice });
  if (cursor) query.set("cursor", cursor);
  const page = await apiJson<Page>(`/api/articles?${query}`);
  if (page.status !== "ok") throw new Error("archive unavailable");
  return page;
}

export function ArticleArchive({ domains, selectedDomainIds, unlocked }: {
  domains: DomainRow[]; selectedDomainIds: number[]; unlocked: boolean;
}) {
  const mine = domains.filter((domain) => selectedDomainIds.includes(domain.id));
  const [choice, setChoice] = useState(() => lastChoice?.choice ?? "all");
  const [items, setItems] = useState<TodayPick[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  // first: 첫 목록(또는 다시 들어와 새로 받기) 실패, more: "더 보기" 실패.
  const [error, setError] = useState<"first" | "more" | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const request = useRef(0);
  const userRef = useRef<string | null>(null);

  /** 떠난 화면·앞 분야의 응답이 늦게 와도 반영하지 않게 번호를 올린다. */
  const dropPending = useCallback(() => { request.current++; }, []);

  // 기억한 목록이 있으면 먼저 보여 주고, 같은 깊이까지 새로 받아 한 번에 바꾼다.
  // 그사이 읽은 글이 제 구간(이어 읽기·다 읽은 글)으로 옮겨 가게 하려는 것이다.
  // 상태는 await 뒤에만 바꾼다. 화면을 비우는 일은 누른 쪽(분야 변경)이 한다.
  useEffect(() => {
    const id = ++request.current;
    void (async () => {
      try {
        const { data: { session } } = await createClient().auth.getSession();
        if (id !== request.current) return;
        const userId = session && !session.user.is_anonymous ? session.user.id : null;
        userRef.current = userId;
        if (choice !== "all" && lastChoice?.userId !== userId) {
          // 다른 계정이 고른 분야는 이어 쓰지 않는다.
          lastChoice = null;
          setChoice("all");
          return;
        }
        const key = rememberKey(userId, choice);
        const saved = key ? remembered.get(key) : undefined;
        if (saved) { setItems(saved.items); setNextCursor(saved.nextCursor); }
        const depth = saved?.items.length ?? 0;
        let all: TodayPick[] = [];
        let cursor: string | null = null;
        do {
          const page = await fetchArchivePage(choice, cursor);
          if (id !== request.current) return;
          all = merge(all, page.items);
          cursor = page.nextCursor;
        } while (cursor && all.length < depth);
        setItems(all);
        setNextCursor(cursor);
        setError(null);
        if (key) remembered.set(key, { items: all, nextCursor: cursor });
      } catch {
        if (id === request.current) setError("first");
      }
    })();
    return dropPending;
  }, [choice, revision, dropPending]);

  const changeDomain = (next: string) => {
    request.current++;
    setItems(null);
    setNextCursor(null);
    setError(null);
    setLoadingMore(false);
    lastChoice = userRef.current ? { userId: userRef.current, choice: next } : null;
    setChoice(next);
  };
  const retryFirst = () => { setError(null); setRevision((value) => value + 1); };
  const loadMore = () => {
    if (!nextCursor || !items) return;
    const id = ++request.current;
    const base = items;
    const key = rememberKey(userRef.current, choice);
    setError(null);
    setLoadingMore(true);
    fetchArchivePage(choice, nextCursor)
      .then((page) => {
        if (id !== request.current) return;
        const all = merge(base, page.items);
        setItems(all);
        setNextCursor(page.nextCursor);
        if (key) remembered.set(key, { items: all, nextCursor: page.nextCursor });
      })
      .catch(() => { if (id === request.current) setError("more"); })
      .finally(() => { if (id === request.current) setLoadingMore(false); });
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
              {error === "more" ? "더 불러오지 못했어요" : "새 목록을 불러오지 못했어요"} ·{" "}
              <button type="button" onClick={error === "more" ? loadMore : retryFirst} className="font-medium underline">다시 시도</button>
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
