"use client";

import { dayKey } from "./day";

/**
 * 탭 화면(홈·콘·단어장)의 마지막 응답을 브라우저에 남겨 두는 곳.
 *
 * 한동안 아무도 안 쓰면 서버 함수가 잠들어서 첫 응답에 2초 넘게 걸린다(2026-11-30
 * 측정, 그중 깨어나는 데 약 1.4초). 탭을 옮기거나 앱을 다시 열 때 로딩 화면 대신
 * 마지막 화면을 먼저 보여 주고 뒤에서 새로 받으려고 둔다. 쓰는 조건은 셋이다.
 * - 같은 사용자 ID: 호출하는 쪽이 세션을 확인한 뒤에 그 ID로만 읽는다.
 * - 같은 날(KST): 하루 읽기 횟수가 날짜로 바뀌므로 어제 것은 버린다.
 * - 같은 버전: 응답 모양이 바뀌는 배포에서는 VERSION을 올려 예전 것을 버린다.
 * 화면마다 그릴 수 있는 모양인지는 각 화면이 다시 확인한다(저장소는 사용자가 손댈 수 있다).
 * 로그아웃(`signOutCurrentDevice`)과 세션이 없을 때 전부 지운다. 본문 열기·횟수 차감·
 * 크레딧 사용은 여전히 서버가 판정하므로, 여기 남은 값이 잠깐 낡아도 화면뿐이다.
 */

export type CachedPage = "home" | "cone" | "words";

const KEYS: Record<CachedPage, string> = {
  home: "artice-home-feed",
  cone: "artice-cone",
  words: "artice-words",
};
const VERSION = 2;

type Entry = { version: number; userId: string; day: string; data: unknown };

/** 이 탭에서 마지막으로 쓴 것. 저장소를 못 쓰는 창(프라이빗 모드 등)에서도 탭 이동 정도는 버틴다. */
const memory = new Map<CachedPage, Entry>();

function usable(entry: Entry | null | undefined, userId: string): unknown | null {
  return entry && entry.version === VERSION && entry.userId === userId && entry.day === dayKey() ? entry.data : null;
}

function stored(page: CachedPage): Entry | null {
  try {
    const raw = window.localStorage.getItem(KEYS[page]);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const entry = value as Partial<Entry>;
    return typeof entry.version === "number" && typeof entry.userId === "string" && typeof entry.day === "string"
      ? entry as Entry : null;
  } catch {
    return null;
  }
}

export function readPageCache(page: CachedPage, userId: string): unknown | null {
  return usable(memory.get(page), userId) ?? usable(stored(page), userId);
}

export function writePageCache(page: CachedPage, userId: string, data: unknown): void {
  const entry: Entry = { version: VERSION, userId, day: dayKey(), data };
  memory.set(page, entry);
  try {
    window.localStorage.setItem(KEYS[page], JSON.stringify(entry));
  } catch {
    // 용량 초과나 저장 차단: 예전 것이 남아 새것처럼 보이지 않게 지우고 메모리만 쓴다.
    try { window.localStorage.removeItem(KEYS[page]); } catch { /* 저장소를 아예 못 쓴다 */ }
  }
}

export function clearPageCache(page: CachedPage): void {
  memory.delete(page);
  try { window.localStorage.removeItem(KEYS[page]); } catch { /* 저장소를 못 쓰면 남은 것도 없다 */ }
}

/** 로그아웃·세션 없음: 이 기기에 남긴 화면을 전부 지운다. */
export function clearPageCaches(): void {
  for (const page of Object.keys(KEYS) as CachedPage[]) clearPageCache(page);
}
