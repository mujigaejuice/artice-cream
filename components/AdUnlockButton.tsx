"use client";

import { useEffect, useRef, useState } from "react";

import { prepareRewardedAd, rewardedAdUnit, type RewardedAd } from "@/lib/ads";
import { apiFetch, apiJson } from "@/lib/client-api";

/**
 * "광고 보고 한 편 더 읽기". 광고.md §2.
 *
 * 광고 단위가 있으면 Google Ad Manager 웹 보상형 광고를 띄운다. 구글이 보상(granted)을 주면
 * 미리 받아 둔 nonce를 바로 상환하고, 광고가 닫힌 뒤 화면을 갱신한다. 지급 여부는 서버의
 * nonce 단일 사용과 하루 상한이 정한다.
 *
 * 단위가 없으면 지금까지의 스텁(광고 없이 1.2초 뒤 상환)으로 동작한다. 실제 단위를 넣는
 * 3단계에서 지운다(광고.md §6).
 *
 * `onUnlocked`이 있는 이유: 해제한 뒤 쿼터를 다시 보려면 부른 화면이 자기 데이터를 다시
 * 가져와야 한다. 넘기지 않으면 페이지를 새로 읽는다.
 */
export function AdUnlockButton({ onUnlocked }: { onUnlocked?: () => void }) {
  const unit = rewardedAdUnit();
  return unit
    ? <RewardedAdButton unit={unit} onUnlocked={onUnlocked} />
    : <StubButton onUnlocked={onUnlocked} />;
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

function finishUnlock(onUnlocked?: () => void) {
  if (onUnlocked) onUnlocked();
  else window.location.reload();
}

type Message = { text: string; alert: boolean };

function Shell({ label, disabled, onClick, message }: {
  label: string; disabled: boolean; onClick: () => void; message: Message | null;
}) {
  return (
    <div className="text-center">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-stone-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-800"
      >
        {label}
      </button>
      {message && (
        <p role={message.alert ? "alert" : "status"}
          className={`mt-2 text-xs ${message.alert ? "text-red-700" : "text-stone-600"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}

/**
 * loading: 슬롯을 준비하는 중 · ready: 누를 수 있다 · playing: 광고가 떠 있거나 상환 중
 * retry: 광고가 없었다, 다시 불러올 수 있다 · off: 미지원·차단·상한·해제 완료
 */
type AdState = "loading" | "ready" | "playing" | "retry" | "off";

function RewardedAdButton({ unit, onUnlocked }: { unit: string; onUnlocked?: () => void }) {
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

  async function watch() {
    const current = ad.current;
    if (!current) return;
    setState("playing");
    setMessage(null);

    let nonce: string;
    try {
      ({ nonce } = await apiJson<{ nonce: string }>("/api/ads/reward"));
    } catch (error) {
      setState("ready");
      setMessage({ text: error instanceof Error ? error.message : "실패했어요", alert: true });
      return;
    }

    // granted가 오는 즉시 상환한다. 광고를 닫기 전에 창을 닫아도 지급이 남는다.
    const pending: { redemption?: Promise<Redeemed> } = {};
    const granted = await current.show(() => { pending.redemption = redeem(nonce); });
    ad.current = null;

    if (!granted || !pending.redemption) {
      prepareAgain({ text: "광고를 끝까지 봐야 한 편 더 열려요", alert: false });
      return;
    }
    const result = await pending.redemption;
    if (result.ok) {
      setState("off");
      finishUnlock(onUnlocked);
    } else if (result.limit) {
      setState("off");
      setMessage({ text: result.message, alert: true });
    } else {
      prepareAgain({ text: result.message, alert: true });
    }
  }

  const label = {
    loading: "광고 불러오는 중…",
    ready: "광고 보고 한 편 더 읽기",
    playing: "광고 재생 중…",
    retry: "광고 다시 불러오기",
    off: "광고 보고 한 편 더 읽기",
  }[state];

  return (
    <Shell
      label={label}
      disabled={state !== "ready" && state !== "retry"}
      onClick={state === "retry" ? () => prepareAgain(null) : watch}
      message={message}
    />
  );
}

/** 광고 단위가 없을 때의 스텁. 광고 없이 nonce를 상환한다 — 운영에서도 3단계 전까지 이대로다. */
function StubButton({ onUnlocked }: { onUnlocked?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  async function unlock() {
    setPlaying(true);
    setMessage(null);
    try {
      const { nonce } = await apiJson<{ nonce: string }>("/api/ads/reward");
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const result = await redeem(nonce);
      if (!result.ok) throw new Error(result.message);
      setPlaying(false);
      finishUnlock(onUnlocked);
    } catch (error) {
      setPlaying(false);
      setMessage({ text: error instanceof Error ? error.message : "실패했어요", alert: true });
    }
  }

  return (
    <Shell
      label={playing ? "광고 재생 중…" : "광고 보고 한 편 더 읽기"}
      disabled={playing}
      onClick={unlock}
      message={message}
    />
  );
}
