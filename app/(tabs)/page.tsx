"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AdUnlockButton, AdUnlockMessage, AdUnlockProvider } from "@/components/AdUnlockButton";
import { ArticleArchive } from "@/components/ArticleArchive";
import { ArticleCard } from "@/components/ArticleCard";
import { FoundationCatalog } from "@/components/FoundationCatalog";
import type { DomainRow } from "@/lib/supabase/types";
import { PageError, PageLoading } from "@/components/ScreenState";
import { apiJson } from "@/lib/client-api";
import type { TodayPick } from "@/lib/feed";
import { clearPageCache, clearPageCaches, readPageCache, writePageCache } from "@/lib/page-cache";
import { createClient } from "@/lib/supabase/client";
import { useRefreshOnResume } from "@/lib/use-refresh-on-resume";

/**
 * 오늘 탭 — 오늘 읽을 것만. 콘은 /cone으로 갈라져 나갔다.
 *
 * 데이터는 `/api/feed`에서 온다(앱출시.md §2). 여기 보이는 `quota.canRead`는
 * 표시용이고, 실제 게이트는 리더 진입에서 `/api/read/open`이 잰다 — 이 값을
 * 위조해도 본문은 오지 않는다(정책.md §7).
 */

type OkFeed = {
  status: "ok";
  picks: TodayPick[];
  originals?: TodayPick[];
  domains?: DomainRow[];
  selectedDomainIds?: number[];
  quota: { remaining: number; canRead: boolean; canUnlockWithAd: boolean };
};
type Feed = { status: "onboarding" } | OkFeed;

/**
 * 저장해 둔 마지막 목록이 지금 코드로 그릴 수 있는 모양인지. 저장소는 사용자가
 * 손댈 수 있고, 배포 사이에 모양이 바뀔 수도 있어서 카드가 쓰는 칸만 확인한다.
 */
function isPick(value: unknown): value is TodayPick {
  const pick = value as TodayPick | null;
  return !!pick && typeof pick.variantId === "number" && typeof pick.articleId === "number" &&
    typeof pick.title === "string" && typeof pick.domain?.slug === "string" && typeof pick.domain?.name_ko === "string";
}
function isOkFeed(value: unknown): value is OkFeed {
  const feed = value as OkFeed | null;
  return !!feed && feed.status === "ok" && Array.isArray(feed.picks) && feed.picks.every(isPick) &&
    (feed.originals === undefined || (Array.isArray(feed.originals) && feed.originals.every(isPick))) &&
    (feed.domains === undefined || Array.isArray(feed.domains)) &&
    (feed.selectedDomainIds === undefined || Array.isArray(feed.selectedDomainIds)) &&
    typeof feed.quota?.remaining === "number" && typeof feed.quota.canRead === "boolean" &&
    typeof feed.quota.canUnlockWithAd === "boolean";
}

export default function TodayPage() {
  const router = useRouter();
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);
  const [filter, setFilter] = useState<"all" | "foundation" | "articles">("all");

  const load = useCallback(() => {
    const current = ++request.current;
    setError(null);
    void (async () => {
      try {
        const { data: { session }, error: sessionError } = await createClient().auth.getSession();
        if (current !== request.current) return;
        if (sessionError) throw sessionError;
        // 앱 시작 주소에서도 공개 소개까지 가는 데 기사 API가 필요하지 않다.
        // 로그인 상태는 화면 분기용이며, 실제 데이터 접근은 API가 다시 검증한다.
        if (!session || session.user.is_anonymous) {
          clearPageCaches();
          setFeed({ status: "onboarding" });
          return;
        }
        const userId = session.user.id;
        // 같은 사용자·같은 날의 마지막 목록이 있으면 먼저 보여 주고(탭 이동, 새로고침,
        // 다시 방문), 없으면 로딩 화면을 띄운다. 어느 쪽이든 아래에서 새로 받는다.
        const cached = readPageCache("home", userId);
        setFeed(isOkFeed(cached) ? cached : null);
        const next = await apiJson<Feed>("/api/feed");
        if (current !== request.current) return;
        if (next.status === "ok") writePageCache("home", userId, next); else clearPageCache("home");
        setFeed(next);
      } catch {
        if (current === request.current) setError("잠시 후 다시 시도해 주세요.");
      }
    })();
  }, []);

  useEffect(() => {
    load();
    return () => { request.current++; };
  }, [load]);
  useRefreshOnResume(load);

  // 세션이 없거나 수준 행이 없으면 온보딩을 끝내지 않은 것이다. 서버 컴포넌트가
  // redirect()로 하던 판정이 여기로 왔다.
  useEffect(() => {
    if (feed?.status === "onboarding") router.replace("/onboarding");
  }, [feed, router]);

  if (error) return (
    <>
      <PageError message={error} onRetry={load} />
      <nav aria-label="공개 안내" className="flex flex-wrap justify-center gap-x-5 text-stone-600">
        <Link href="/onboarding" className="ac-intro-link">서비스 소개·로그인</Link>
        <Link href="/privacy" className="ac-intro-link">개인정보처리방침</Link>
        <Link href="/account/delete/" className="ac-intro-link">계정 및 데이터 삭제</Link>
      </nav>
    </>
  );
  if (!feed || feed.status === "onboarding") {
    return <PageLoading label="오늘의 아티클을 불러오고 있어요" />;
  }

  const { picks, quota } = feed;
  const originals = feed.originals ?? [];
  const recommended = originals.find(p => feed.selectedDomainIds?.includes(p.domain.id) && p.progressStatus !== "saved" && p.progressStatus !== "completed");

  // 광고 버튼과 잠긴 카드가 광고 슬롯 하나를 같이 쓴다(AdUnlockButton.tsx).
  return (
    <AdUnlockProvider enabled={!quota.canRead && quota.canUnlockWithAd}>
    <main className="lg:mx-auto lg:max-w-[960px]">
      <header className="mb-5 flex items-baseline justify-between">
        <h1 className="text-xl font-bold tracking-tight text-stone-900">
          <span className="ac-mark">오늘의 아티클</span>
        </h1>
        <p className="text-xs text-stone-500">
          {quota.canRead ? `오늘 ${quota.remaining}편 남음` : "새 글 열람 횟수를 다 썼어요"}
        </p>
      </header>

      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="콘텐츠 종류" className="flex gap-2">
            {([["all", "전체"], ["foundation", "기초"], ["articles", "아티클"]] as const).map(([key,label]) =>
              <button key={key} type="button" aria-pressed={filter===key} onClick={()=>setFilter(key)}
                className={`rounded-full px-3 py-2 text-sm font-medium sm:px-4 ${filter===key ? "bg-stone-900 text-white" : "bg-white text-stone-600 hover:bg-stone-100"}`}>{label}</button>)}
          </nav>
          {/* 횟수를 다 쓰고 광고로 더 열 수 있을 때만 그려진다. */}
          <AdUnlockButton variant="pill" onUnlocked={load} />
        </div>
        <AdUnlockMessage className="mt-2 text-right" />
      </div>
      {filter === "foundation" ? <FoundationCatalog picks={originals} domains={feed.domains ?? []} selectedDomainIds={feed.selectedDomainIds ?? []} unlocked={quota.canRead}/>
      : filter === "articles" ? <ArticleArchive domains={feed.domains ?? []} selectedDomainIds={feed.selectedDomainIds ?? []} unlocked={quota.canRead}/> : <>
      {recommended && <section className="mb-6" aria-label="추천 기초">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-semibold text-stone-700">처음이라면 여기부터</h2>
          <button type="button" onClick={()=>setFilter("foundation")} className="text-xs text-stone-600 underline">기초 {originals.length}편 모두 보기</button></div>
        <ArticleCard pick={recommended} unlocked={quota.canRead}/>
      </section>}

      {picks.length === 0 && !recommended ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center">
          <p className="text-sm text-stone-600">
            읽을 아티클이 아직 준비되지 않았어요.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            준비를 마친 아티클부터 보여 드릴게요.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {picks.map((pick) => (
            <li key={pick.variantId}>
              <ArticleCard pick={pick} unlocked={quota.canRead} />
            </li>
          ))}
        </ul>
      )}
      </>}

      {!quota.canRead && (
        <p className="mt-4 text-center">
          <Link href="/cone" className="text-sm font-medium text-stone-600 underline">
            쌓은 스쿱을 콘에서 볼 수 있어요 →
          </Link>
        </p>
      )}
    </main>
    </AdUnlockProvider>
  );
}
