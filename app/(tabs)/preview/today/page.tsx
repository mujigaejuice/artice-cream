"use client";

import { notFound } from "next/navigation";

import { PreviewBar } from "@/app/(tabs)/preview/page";
import { ArticleCard } from "@/components/ArticleCard";
import { AdUnlockButton, AdUnlockMessage, AdUnlockProvider } from "@/components/AdUnlockButton";
import { mockPicks } from "@/lib/mock";
import { useQueryParams } from "@/lib/use-query";

/**
 * 오늘 탭 미리보기. ?locked=1 을 붙이면 쿼터 소진 상태를 본다.
 * 광고 자리는 홈과 같다: 필터 줄 버튼과 잠긴 카드가 광고 슬롯 하나를 같이 쓴다.
 * `NEXT_PUBLIC_ADS_DEMO=1`이면 구글 데모 광고가 뜬다(상환 API는 로그인이 있어야 한다).
 */

export default function TodayPreview() {
  if (process.env.NODE_ENV === "production") notFound();

  const canRead = useQueryParams()?.get("locked") !== "1";

  return (
    <AdUnlockProvider enabled={!canRead}>
    <main>
      <PreviewBar here="today" />

      <header className="mb-5 flex items-baseline justify-between">
        <h1 className="text-xl font-bold tracking-tight text-stone-900">
          <span className="ac-mark">오늘의 아티클</span>
        </h1>
        <p className="text-xs text-stone-500">
          {canRead ? "오늘 1편 남음" : "오늘 분량을 다 읽었어요"}
        </p>
      </header>

      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="콘텐츠 종류" className="flex gap-2">
            {["전체", "기초", "아티클"].map((label, i) =>
              <button key={label} type="button" aria-pressed={i === 0}
                className={`rounded-full px-3 py-2 text-sm font-medium sm:px-4 ${i === 0 ? "bg-stone-900 text-white" : "bg-white text-stone-600"}`}>{label}</button>)}
          </nav>
          <AdUnlockButton variant="pill" onUnlocked={() => {}} />
        </div>
        <AdUnlockMessage className="mt-2 text-right" />
      </div>

      <ul className="space-y-3">
        {mockPicks.map((pick) => (
          <li key={pick.variantId}>
            <ArticleCard pick={pick} unlocked={canRead} />
          </li>
        ))}
      </ul>
    </main>
    </AdUnlockProvider>
  );
}
