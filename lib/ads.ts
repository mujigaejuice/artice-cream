/**
 * Google Ad Manager 웹 보상형 광고(GPT)의 경계. 브라우저에서만 부른다. 광고.md §2.
 *
 * 보상 판단은 여기서 하지 않는다. `show`가 알려 주는 granted는 "구글이 보상을 줬다"는
 * 브라우저 신호일 뿐이고, 지급은 서버의 nonce 상환과 하루 상한이 정한다(광고.md §2-1).
 *
 * GPT 스크립트는 `next/script`가 아니라 여기서 직접 넣는다. 광고 버튼이 그려지는 화면에서만
 * 불러오고, 광고 차단으로 스크립트가 막힌 것을 `error`로 알아채야 하기 때문이다.
 */

/** Google의 GPT 샘플이 쓰는 데모 광고 단위. 실제 계정 없이 광고가 뜬다. */
export const DEMO_REWARDED_UNIT = "/22639388115/rewarded_web_example";

const GPT_SRC = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";

/** 광고가 준비되기를 기다리는 시간. 우리가 정한 값이다(광고.md §2). */
const READY_TIMEOUT_MS = 10_000;

/**
 * 쓸 광고 단위. 없으면 null — 버튼은 지금의 스텁으로 동작한다(광고.md §6).
 * `NEXT_PUBLIC_ADS_DEMO=1`이면 실제 단위가 있어도 데모 단위를 쓴다. 개발에서만 켠다.
 */
export function rewardedAdUnit(): string | null {
  if (process.env.NEXT_PUBLIC_ADS_DEMO === "1") return DEMO_REWARDED_UNIT;
  return process.env.NEXT_PUBLIC_GAM_REWARDED_UNIT?.trim() || null;
}

export type RewardedAd = {
  /**
   * 광고를 띄운다. 구글이 보상을 주면 `onGranted`를 한 번 부른다.
   * 광고가 닫히면 끝나고, 보상을 받았는지를 돌려준다. 슬롯은 이때 정리된다.
   */
  show(onGranted: () => void): Promise<boolean>;
  /** 쓰지 않고 버린다. */
  destroy(): void;
};

export type PrepareResult =
  | { status: "ready"; ad: RewardedAd }
  /** 페이지나 기기가 보상형 광고 조건을 못 채운다(`defineOutOfPageSlot`이 null). */
  | { status: "unsupported" }
  /** 보여줄 광고가 없거나 제때 준비되지 않았다. */
  | { status: "no_fill" }
  /** GPT 스크립트를 못 불러왔다. 대개 광고 차단이다. */
  | { status: "blocked" }
  | { status: "aborted" };

type Slot = { addService(service: unknown): Slot };
type SlotEvent = { slot: Slot; isEmpty?: boolean; makeRewardedVisible?: () => void };
type Handler = (event: SlotEvent) => void;
type PubAds = {
  addEventListener(type: string, handler: Handler): unknown;
  removeEventListener(type: string, handler: Handler): unknown;
};
type Googletag = {
  apiReady?: boolean;
  cmd: { push(fn: () => void): unknown };
  enums: { OutOfPageFormat: { REWARDED: unknown } };
  defineOutOfPageSlot(unit: string, format: unknown): Slot | null;
  pubads(): PubAds;
  enableServices(): void;
  display(slot: Slot): void;
  destroySlots(slots: Slot[]): boolean;
};
type GptWindow = Window & { googletag?: Googletag };

let loading: Promise<boolean> | null = null;

/** GPT를 한 번만 넣는다. 실패하면 다음 시도에서 다시 넣는다. */
function loadGpt(): Promise<boolean> {
  const w = window as GptWindow;
  w.googletag = w.googletag ?? ({ cmd: [] } as unknown as Googletag);
  if (w.googletag.apiReady) return Promise.resolve(true);
  loading ??= new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.async = true;
    script.src = GPT_SRC;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(true);
    script.onerror = () => {
      loading = null;
      script.remove();
      resolve(false);
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** 구글 규칙상 보상형 광고는 한 번에 하나만 요청한다. 새로 준비하면 앞의 것을 버린다. */
let active: (() => void) | null = null;

/** 보상형 슬롯 하나를 정의하고, 광고가 준비되면 `ready`로 돌려준다. */
export function prepareRewardedAd(
  unit: string,
  { signal, timeoutMs = READY_TIMEOUT_MS }: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<PrepareResult> {
  active?.();

  return new Promise<PrepareResult>((resolve) => {
    let slot: Slot | null = null;
    let settled = false;
    let readyEvent: SlotEvent | null = null;
    let onGranted: (() => void) | null = null;
    let granted = false;
    let onClosed: ((granted: boolean) => void) | null = null;
    const handlers: [string, Handler][] = [];

    /** 슬롯과 리스너를 정리한다. 광고가 떠 있었다면 `show`도 여기서 끝난다. */
    const cleanup = () => {
      const googletag = (window as GptWindow).googletag;
      for (const [type, handler] of handlers) googletag?.pubads().removeEventListener(type, handler);
      handlers.length = 0;
      if (slot) googletag?.destroySlots([slot]);
      slot = null;
      if (active === release) active = null;
      const done = onClosed;
      onClosed = null;
      done?.(granted);
    };
    // 다음 준비가 이걸 버릴 때: 아직 준비 중이면 aborted로 끝내고, 아니면 정리만 한다.
    const release = () => (settled ? cleanup() : finish({ status: "aborted" }));
    active = release;

    const finish = (result: PrepareResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      if (result.status !== "ready") cleanup();
      resolve(result);
    };
    const abort = () => finish({ status: "aborted" });
    const timer = setTimeout(() => finish({ status: "no_fill" }), timeoutMs);
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort", abort);

    const ad: RewardedAd = {
      show(callback) {
        onGranted = callback;
        return new Promise<boolean>((done) => {
          onClosed = done;
          readyEvent?.makeRewardedVisible?.();
        });
      },
      destroy: cleanup,
    };

    const on = (type: string, handler: Handler) => {
      const own: Handler = (event) => { if (slot && event.slot === slot) handler(event); };
      handlers.push([type, own]);
      (window as GptWindow).googletag!.pubads().addEventListener(type, own);
    };

    loadGpt().then((loaded) => {
      if (settled) return;
      if (!loaded) return finish({ status: "blocked" });
      const googletag = (window as GptWindow).googletag!;
      googletag.cmd.push(() => {
        if (settled) return;
        slot = googletag.defineOutOfPageSlot(unit, googletag.enums.OutOfPageFormat.REWARDED);
        if (!slot) return finish({ status: "unsupported" });
        slot.addService(googletag.pubads());
        on("slotRenderEnded", (event) => { if (event.isEmpty) finish({ status: "no_fill" }); });
        on("rewardedSlotReady", (event) => {
          readyEvent = event;
          finish({ status: "ready", ad });
        });
        // 일부 광고는 끝나기 전에 보상을 준다. closed가 아니라 granted를 기준으로 한다.
        on("rewardedSlotGranted", () => {
          if (granted) return;
          granted = true;
          onGranted?.();
        });
        on("rewardedSlotClosed", cleanup);
        googletag.enableServices();
        googletag.display(slot);
      });
    });
  });
}
