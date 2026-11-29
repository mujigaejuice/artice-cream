"use client";

import { dayKey } from "./day";

/**
 * 홈(오늘 탭) 목록을 브라우저에 남겨 두는 곳.
 *
 * 한동안 아무도 안 쓰면 서버 함수가 잠들어서 첫 응답에 2초 넘게 걸린다(2026-11-30
 * 측정, 그중 깨어나는 데 약 1.4초). 그동안 로딩 화면 대신 마지막 목록을 먼저 보여 주고
 * 뒤에서 새로 받으려고 둔다. 쓰는 조건은 셋이다.
 * - 같은 사용자 ID: 호출하는 쪽이 세션을 확인한 뒤에 그 ID로만 읽는다.
 * - 같은 날(KST): 하루 읽기 횟수가 날짜로 바뀌므로 어제 목록은 버린다.
 * - 같은 버전: 응답 모양이 바뀌는 배포에서는 VERSION을 올려 예전 것을 버린다.
 * 로그아웃(`signOutCurrentDevice`)과 세션이 없을 때 지운다. 본문 열기와 횟수 차감은
 * 여전히 서버(`/api/read/open`)가 판정하므로, 여기 남은 제목이 잠깐 낡아도 그것뿐이다.
 */

const KEY = "artice-home-feed";
const VERSION = 1;

type Entry = { version: number; userId: string; day: string; feed: unknown };

/** 이 탭에서 마지막으로 쓴 것. 저장소를 못 쓰는 창(프라이빗 모드 등)에서도 탭 이동 정도는 버틴다. */
let memory: Entry | null = null;

function usable(entry: Entry | null, userId: string): unknown | null {
  return entry && entry.version === VERSION && entry.userId === userId && entry.day === dayKey() ? entry.feed : null;
}

function stored(): Entry | null {
  try {
    const raw = window.localStorage.getItem(KEY);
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

export function readFeedCache(userId: string): unknown | null {
  return usable(memory, userId) ?? usable(stored(), userId);
}

export function writeFeedCache(userId: string, feed: unknown): void {
  memory = { version: VERSION, userId, day: dayKey(), feed };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // 용량 초과나 저장 차단: 예전 것이 남아 새것처럼 보이지 않게 지우고 메모리만 쓴다.
    try { window.localStorage.removeItem(KEY); } catch { /* 저장소를 아예 못 쓴다 */ }
  }
}

export function clearFeedCache(): void {
  memory = null;
  try { window.localStorage.removeItem(KEY); } catch { /* 저장소를 못 쓰면 남은 것도 없다 */ }
}
