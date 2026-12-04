"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import { prepareRewardedAd, rewardedAdUnit, type RewardedAd } from "@/lib/ads";
import { apiFetch, apiJson } from "@/lib/client-api";

/**
 * "광고 보고 한 편 더 읽기". 광고.md §2.
 *
 * 광고 단위가 있으면 Google Ad Manager 웹 보상형 광고를 띄운다. 구글이 보상(granted)을 주면
 * 미리 받아 둔 nonce를 바로 상환한다. 지급 여부는 서버의 nonce 단일 사용과 하루 상한이 정한다.
 *
 * 단위가 없으면 지금까지의 스텁(광고 없이 1.2초 뒤 상환)으로 동작한다. 실제 단위를 넣는
 * 3단계에서 지운다(광고.md §6).
 *
 * 한 화면에 광고를 시작하는 자리가 여럿이다(필터 줄 버튼, 잠긴 카드마다). 구글 규칙상 보상형
 * 슬롯은 한 번에 하나라서, 자리마다 슬롯을 준비하면 서로를 버린다. 그래서 화면에
 * `AdUnlockProvider`를 하나 두고 모든 자리가 그 슬롯 하나를 같이 쓴다.
 */

export type AdState =
  /** 슬롯을 준비하는 중 */
  | "loading"
  /** 누르면 바로 광고가 뜬다 */
  | "ready"
  /** 광고가 떠 있거나 상환 중 */
  | "playing"
  /** 광고가 없었다. 다시 불러올 수 있다 */
  | "retry"
  /** 미지원·차단·상한·해제 완료 */
  | "off";

export type Message = { text: string; alert: boolean };

export type AdUnlock = {
  state: AdState;
  message: Message | null;
  /** 광고를 보여 주고 상환까지 한다. 서버가 한 편을 더 열어 주면 true. */
  watch(): Promise<boolean>;
  /** `retry` 상태에서 새 슬롯을 준비한다. */
  retry(): void;
};

/** undefined: 제공자가 없다(버튼이 스스로 만든다) · null: 이 화면에서는 광고를 권하지 않는다. */
const AdUnlockContext = createContext<AdUnlock | null | undefined>(undefined);

/** 광고로 한 편 더 열 수 있으면 그 화면의 광고 상태를, 아니면 null. */
export function useAdUnlock(): AdUnlock | null {
  return useContext(AdUnlockContext) ?? null;
}

/**
 * 화면 하나에 광고 슬롯 하나. `enabled`가 false면(아직 읽을 수 있거나 광고 상한에 닿았으면)
 * GPT를 건드리지 않고 하위 자리들은 광고를 권하지 않는다.
 */
export function AdUnlockProvider({ enabled, children }: { enabled: boolean; children?: ReactNode }) {
  if (!enabled) return <AdUnlockContext.Provider value={null}>{children}</AdUnlockContext.Provider>;
  const unit = rewardedAdUnit();
  return unit
    ? <RewardedProvider unit={unit}>{children}</RewardedProvider>
    : <StubProvider>{children}</StubProvider>;
}

const LIMIT_MESSAGE = "오늘 광고로 열 수 있는 만큼 다 열었어요";

type Redeemed = { ok: true } | { ok: false; limit: boolean; message: string };

async function redeem(nonce: string): Promise<Redeemed> {
  try {
    const res = await apiFetch("/api/ads/reward", { method: "POST", body: JSON.stringify({ nonce }) });
    if (res.ok) return { ok: true };
    const body = await res.json().catch(() => ({}));
    if (res.status === 429) return { ok: false, limit: true, message: LIMIT_MESSAGE };
    return { ok: false, limit: false, message: body.error ?? "적립에 실패했어요" };
  } catch {
    return { ok: false, limit: false, message: "적립에 실패했어요" };
  }
}

function RewardedProvider({ unit, children }: { unit: string; children: ReactNode }) {
  const [state, setState] = useState<AdState>("loading");
  const [message, setMessage] = useState<Message | null>(null);
  // 올리면 새 슬롯을 준비한다. 구글 규칙상 다 쓴 슬롯은 다시 쓰지 않는다.
  const [attempt, setAttempt] = useState(0);
  const ad = useRef<RewardedAd | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    prepareRewardedAd(unit, { signal: controller.signal }).then((result) => {
      if (controller.signal.aborted) {
        if (result.status === "ready") result.ad.destroy();
        return;
      }
      if (result.status === "ready") {
        ad.current = result.ad;
        setState("ready");
      } else if (result.status === "unsupported") {
        setState("off");
        setMessage({ text: "이 화면에서는 광고를 볼 수 없어요", alert: false });
      } else if (result.status === "no_fill") {
        setState("retry");
        setMessage({ text: "지금은 보여줄 광고가 없어요", alert: false });
      } else if (result.status === "blocked") {
        setState("off");
        setMessage({ text: "광고를 불러오지 못했어요. 광고 차단을 끄고 새로고침해 주세요", alert: true });
      }
    });
    return () => {
      controller.abort();
      ad.current?.destroy();
      ad.current = null;
    };
  }, [unit, attempt]);

  function prepareAgain(next: Message | null) {
    setMessage(next);
    setState("loading");
    setAttempt((n) => n + 1);
  }

  async function watch(): Promise<boolean> {
    const current = ad.current;
    if (!current || state !== "ready") return false;
    setState("playing");
    setMessage(null);

    let nonce: string;
    try {
      ({ nonce } = await apiJson<{ nonce: string }>("/api/ads/reward"));
    } catch (error) {
      setState("ready");
      setMessage({ text: error instanceof Error ? error.message : "실패했어요", alert: true });
      return false;
    }

    // granted가 오는 즉시 상환한다. 광고를 닫기 전에 창을 닫아도 지급이 남는다.
    const pending: { redemption?: Promise<Redeemed> } = {};
    const granted = await current.show(() => { pending.redemption = redeem(nonce); });
    ad.current = null;

    if (!granted || !pending.redemption) {
      prepareAgain({ text: "광고를 끝까지 봐야 한 편 더 열려요", alert: false });
      return false;
    }
    const result = await pending.redemption;
    if (result.ok) {
      setState("off");
      return true;
    }
    if (result.limit) {
      setState("off");
      setMessage({ text: result.message, alert: true });
    } else {
      prepareAgain({ text: result.message, alert: true });
    }
    return false;
  }

  const value: AdUnlock = { state, message, watch, retry: () => { if (state === "retry") prepareAgain(null); } };
  return <AdUnlockContext.Provider value={value}>{children}</AdUnlockContext.Provider>;
}

/** 광고 단위가 없을 때의 스텁. 광고 없이 nonce를 상환한다 — 운영에서도 3단계 전까지 이대로다. */
function StubProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdState>("ready");
  const [message, setMessage] = useState<Message | null>(null);

  async function watch(): Promise<boolean> {
    if (state !== "ready") return false;
    setState("playing");
    setMessage(null);
    try {
      const { nonce } = await apiJson<{ nonce: string }>("/api/ads/reward");
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const result = await redeem(nonce);
      if (!result.ok) throw new Error(result.message);
      setState("off");
      return true;
    } catch (error) {
      setState("ready");
      setMessage({ text: error instanceof Error ? error.message : "실패했어요", alert: true });
      return false;
    }
  }

  const value: AdUnlock = { state, message, watch, retry: () => {} };
  return <AdUnlockContext.Provider value={value}>{children}</AdUnlockContext.Provider>;
}

/**
 * 버튼에 쓰는 글. 휴대폰 필터 줄에는 `short`를 쓴다 — 360px 폭에서도 필터 셋과 한 줄에
 * 들어가야 한다(필터 186px + 간격 + 버튼 ≤ 328px).
 */
export function adLabel(state: AdState): { full: string; short: string } {
  switch (state) {
    case "loading": return { full: "광고 불러오는 중…", short: "광고 준비 중…" };
    case "playing": return { full: "광고 재생 중…", short: "광고 재생 중…" };
    case "retry": return { full: "광고 다시 불러오기", short: "다시 불러오기" };
    default: return { full: "광고 보고 한 편 더 읽기", short: "광고로 한 편 더" };
  }
}

function finishUnlock(onUnlocked?: () => void) {
  if (onUnlocked) onUnlocked();
  else window.location.reload();
}

/**
 * 광고를 보고 한 편 더 여는 버튼.
 *
 * - `block`(기본): 읽기 벽처럼 홀로 놓인다. 아래에 안내 문구를 같이 그린다.
 * - `pill`: 홈 필터 줄에 놓인다. 안내 문구는 `AdUnlockMessage`가 따로 그린다.
 *
 * 둘러싼 `AdUnlockProvider`가 있으면 그 슬롯을 쓰고, 없으면 스스로 하나 만든다.
 * `onUnlocked`이 있는 이유: 해제한 뒤 쿼터를 다시 보려면 부른 화면이 자기 데이터를 다시
 * 가져와야 한다. 넘기지 않으면 페이지를 새로 읽는다.
 */
export function AdUnlockButton({ onUnlocked, variant = "block" }: {
  onUnlocked?: () => void; variant?: "block" | "pill";
}) {
  const shared = useContext(AdUnlockContext);
  if (shared === undefined) {
    return (
      <AdUnlockProvider enabled>
        <AdUnlockButton onUnlocked={onUnlocked} variant={variant} />
      </AdUnlockProvider>
    );
  }
  if (shared === null) return null;
  return <UnlockButton ad={shared} onUnlocked={onUnlocked} variant={variant} />;
}

function UnlockButton({ ad, onUnlocked, variant }: {
  ad: AdUnlock; onUnlocked?: () => void; variant: "block" | "pill";
}) {
  const label = adLabel(ad.state);
  const disabled = ad.state !== "ready" && ad.state !== "retry";
  async function onClick() {
    if (ad.state === "retry") return ad.retry();
    if (await ad.watch()) finishUnlock(onUnlocked);
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-2 text-sm font-medium text-amber-950 transition hover:bg-amber-200 disabled:opacity-60 sm:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-800"
      >
        <svg aria-hidden="true" viewBox="0 0 12 12" className="hidden h-3 w-3 shrink-0 fill-current sm:block"><path d="M3 1.5v9l7.5-4.5z" /></svg>
        <span className="sm:hidden">{label.short}</span>
        <span className="hidden sm:inline">{label.full}</span>
      </button>
    );
  }

  return (
    <div className="text-center">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-stone-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-800"
      >
        {label.full}
      </button>
      <AdMessageText message={ad.message} className="mt-2" />
    </div>
  );
}

function AdMessageText({ message, className = "" }: { message: Message | null; className?: string }) {
  if (!message) return null;
  return (
    <p role={message.alert ? "alert" : "status"}
      className={`${className} text-xs ${message.alert ? "text-red-700" : "text-stone-600"}`}>
      {message.text}
    </p>
  );
}

/** `pill` 버튼과 짝을 이루는 안내 문구. 광고를 권하지 않는 화면에서는 아무것도 그리지 않는다. */
export function AdUnlockMessage({ className = "" }: { className?: string }) {
  const ad = useAdUnlock();
  return <AdMessageText message={ad?.message ?? null} className={className} />;
}
