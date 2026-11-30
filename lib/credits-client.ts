"use client";

import { apiJson } from "./client-api";
import { CREDITS_CHANGED_EVENT } from "./cosmetics";
import type { CreditSnapshot } from "./credits";
import { MUSIC_EQUIPPED_EVENT } from "./shop-music";

/**
 * `/api/credits`를 같은 순간에 여러 곳(노트북 상단 바·배경 음악·콘 화면)이 부르면 요청
 * 하나로 묶는다. 화면을 처음 열 때 두세 번 나가던 요청이 한 번이 된다.
 *
 * 묶는 건 진행 중이면서 1초 안에 시작한 요청뿐이다. 오래 걸리는 요청에 나중 호출이 붙으면,
 * 그사이 퀴즈 적립·구매로 바뀐 잔액 대신 예전 값을 받을 수 있어서다. 구매(CREDITS_CHANGED)
 * 나 음악 장착(MUSIC_EQUIPPED) 알림이 오면 진행 중인 요청도 묶지 않는다. 알림은 동기로
 * 돌고, 다시 부르는 쪽은 렌더나 await 뒤에 부르므로 그때는 이미 비어 있다.
 */

const JOIN_WINDOW_MS = 1000;

let shared: { promise: Promise<CreditSnapshot>; startedAt: number } | null = null;
let listening = false;

function listenForChanges() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  const drop = () => { shared = null; };
  window.addEventListener(CREDITS_CHANGED_EVENT, drop);
  window.addEventListener(MUSIC_EQUIPPED_EVENT, drop);
}

export function fetchCreditSnapshot(): Promise<CreditSnapshot> {
  listenForChanges();
  const now = Date.now();
  if (shared && now - shared.startedAt < JOIN_WINDOW_MS) return shared.promise;
  const entry = { promise: apiJson<CreditSnapshot>("/api/credits"), startedAt: now };
  shared = entry;
  const settle = () => { if (shared === entry) shared = null; };
  entry.promise.then(settle, settle);
  return entry.promise;
}
