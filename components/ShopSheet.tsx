"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { BowlBackdrop } from "@/components/BowlBackdrop";
import { ScoopBowl } from "@/components/ScoopBowl";
import { ScoopCone } from "@/components/ScoopCone";
import { ConeScene } from "@/components/ConeScene";
import { isCoatingTopping } from "@/components/ScoopTopping";
import { apiFetch, apiJson } from "@/lib/client-api";
import { safeEquipped, safeScoopColors, type CosmeticItem, type CosmeticSlot, type Equipped,
  type ScoopColors, type ShopSnapshot } from "@/lib/cosmetics";
import { defaultScoopHex, DOMAIN_FLAVORS } from "@/lib/color";
import { dayKey } from "@/lib/day";
import type { Scoop } from "@/lib/feed";
import { MUSIC_EQUIPPED_EVENT, MUSIC_PREVIEW_EVENT, MUSIC_TRACKS, isMusicKey } from "@/lib/shop-music";
import { createClient } from "@/lib/supabase/client";

const slots: { slot: CosmeticSlot; label: string }[] = [
  { slot: "palette", label: "스쿱 색" }, { slot: "texture", label: "질감" },
  { slot: "topping", label: "토핑" }, { slot: "cone", label: "콘" },
  { slot: "bowl", label: "보울" },
  { slot: "background", label: "배경" },
  { slot: "music", label: "배경음악" },
];

/** 꾸미기 모달의 두 화면: 이미 산 꾸미기를 고르는 곳과 아직 안 산 꾸미기를 사는 곳. */
type View = "owned" | "shop";
const VIEWS: { view: View; label: string }[] = [{ view: "owned", label: "보유 중" }, { view: "shop", label: "상점" }];

/** 보울 상품은 화면 폭과 상관없이 이 문구를 보여 준다 — 보울은 1024px 이상 화면의 내 콘에서만 그려진다. */
const BOWL_NOTE = "노트북처럼 넓은 화면의 내 콘 보울에 적용돼요";

/** 아직 안 산 "베리빛 스쿱"의 견본 색 — 이름대로 베리 계열(블루베리·라즈베리·구스베리·블랙베리…)로, 분야끼리는 구분된다. */
const SAMPLE_COLORS: ScoopColors = {
  cloud: "#8EA8E6", infra: "#E9799A", data: "#A9C98B", "cs-fundamentals": "#F4C9D6",
  "deep-learning": "#8C79C4", llm: "#C08AD8", "ai-security": "#F28B8E", security: "#C85E73",
};

function ShopArtwork({ product, scoops, equipped, scoopColors }: {
  product: CosmeticItem; scoops: Scoop[]; equipped: Equipped; scoopColors: ScoopColors;
}) {
  if (product.slot === "music") {
    const track = isMusicKey(product.assetKey) ? MUSIC_TRACKS[product.assetKey] : null;
    return <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl"
      style={{ backgroundColor: track?.light ?? "#EDE9E0" }} aria-hidden="true">
      <svg viewBox="0 0 160 96" className="h-24 w-full" fill="none">
        <path d="M0 71c24-25 37-9 57-27s37-14 53-4 31 4 50-15" stroke={track?.color ?? "#847A87"}
          strokeWidth="2" strokeLinecap="round" opacity=".6" />
        <circle cx="80" cy="48" r="33" fill="#292333" />
        <circle cx="80" cy="48" r="23" stroke="#FFF8F0" strokeWidth="1.5" opacity=".6" />
        <circle cx="80" cy="48" r="9" fill={track?.color ?? "#847A87"} />
        <circle cx="80" cy="48" r="2" fill="#FFF8F0" />
        <path d="M43 78v-18m0 18c-4-3-7-1-7 2s7 5 7-2Zm87-50V14l-13 3v23m13-12-13 3m0 9c-4-3-7-1-7 2s7 5 7-2Z"
          stroke="#292333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>;
  }
  const look = { ...equipped, [product.slot]: product.assetKey };
  const colors = product.slot === "palette" && !product.owned ? SAMPLE_COLORS : scoopColors;
  if (product.slot === "bowl") {
    // 보울 장면과 같은 3:2 — 배경(slice)과 보울(meet)이 같은 배율로 맞아 실제 화면과 어긋나지 않는다.
    return <div className="relative isolate aspect-3/2 overflow-hidden rounded-xl bg-[#f3efe7]" aria-hidden="true">
      <BowlBackdrop scene={look.background} />
      <div className="relative z-10 h-full"><ScoopBowl scoops={scoops.slice(-2)} equipped={look}
        scoopColors={colors} interactive={false} /></div>
    </div>;
  }
  return <div className="relative isolate flex h-28 items-center justify-center overflow-hidden rounded-xl bg-[#EDE9E0]"
    aria-hidden="true">
    <ConeScene scene={look.background} />
    <div className="relative z-10 w-24"><ScoopCone scoops={scoops.slice(-1)} equipped={look}
      scoopColors={colors} interactive={false}
      previewCrop={product.slot === "topping" || product.slot === "texture" || product.slot === "palette"} /></div>
    {product.slot === "palette" && <div className="absolute bottom-1 right-2 z-10 flex gap-0.5 rounded-full bg-white/85 p-1">
      {Object.values(SAMPLE_COLORS).map((color) => <span key={color} className="size-1.5 rounded-full"
        style={{ backgroundColor: color }} />)}
    </div>}
  </div>;
}

type Props = {
  userId: string;
  /** 꾸미는 콘의 달('YYYY-MM'). 콘 하나 = 한 달이라 적용도 이 달에만 한다(배경음악은 모든 달 공통). */
  month: string;
  /** 이번 달('YYYY-MM') — 안내 문구에서 "이번 달"로 부르기 위해서만 쓴다. */
  currentMonth: string;
  scoops: Scoop[];
  onClose: () => void;
  onApplied: (equipped: Equipped) => void;
  onColorsChanged?: (colors: ScoopColors) => void;
  onBalanceChanged: () => void;
};

export function ShopSheet({ userId, month, currentMonth, scoops, onClose, onApplied, onColorsChanged,
  onBalanceChanged }: Props) {
  const [shop, setShop] = useState<ShopSnapshot | null>(null);
  /** 고른 화면. 고르기 전에는 산 것이 있으면 보유 중, 없으면 상점을 먼저 보여 준다. */
  const [chosenView, setChosenView] = useState<View | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewingMusic, setPreviewingMusic] = useState<string | null>(null);
  const [draftColors, setDraftColors] = useState<ScoopColors>({});
  const [previewDomain, setPreviewDomain] = useState<keyof ScoopColors>("cloud");
  const requestId = useRef(0);
  const previewAudio = useRef<HTMLAudioElement | null>(null);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const tabs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});
  const previousFocus = useRef<HTMLElement | null>(null);

  const stopPreview = useCallback(() => {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    previewTimer.current = null;
    const player = previewAudio.current;
    previewAudio.current = null;
    if (player) { player.pause(); player.removeAttribute("src"); player.load(); }
    setPreviewingMusic(null);
    window.dispatchEvent(new window.CustomEvent(MUSIC_PREVIEW_EVENT, { detail: false }));
  }, []);

  function playPreview(product: CosmeticItem) {
    if (!isMusicKey(product.assetKey)) return;
    if (previewingMusic === product.id) { stopPreview(); return; }
    stopPreview();
    const player = new window.Audio(MUSIC_TRACKS[product.assetKey].source);
    player.volume = 0.28;
    player.preload = "none";
    player.onended = stopPreview;
    player.onerror = () => { stopPreview(); setError("음악을 불러오지 못했어요. 다시 시도해 주세요."); };
    previewAudio.current = player;
    previewTimer.current = setTimeout(stopPreview, 15_000);
    setPreviewingMusic(product.id);
    window.dispatchEvent(new window.CustomEvent(MUSIC_PREVIEW_EVENT, { detail: true }));
    void player.play().catch(() => { stopPreview(); setError("미리듣기를 시작하지 못했어요. 다시 눌러 주세요."); });
  }

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setError("");
    try {
      const next = await apiJson<ShopSnapshot>(`/api/shop?month=${month}`);
      if (id !== requestId.current) return null;
      if (next.userId !== userId) throw new Error("계정이 변경됐어요.");
      setShop(next);
      onApplied(safeEquipped(next.equipped));
      const colors = safeScoopColors(next.scoopColors);
      setDraftColors(colors);
      onColorsChanged?.(colors);
      return next;
    } catch {
      if (id === requestId.current) setError("꾸미기 정보를 불러오지 못했어요. 다시 시도해 주세요.");
      return null;
    }
  }, [month, onApplied, onColorsChanged, userId]);

  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    void load();
    return () => { requestId.current++; stopPreview(); previousFocus.current?.focus(); };
  }, [load, stopPreview]);

  useEffect(() => {
    const { data: { subscription } } = createClient().auth.onAuthStateChange((_event, session) => {
      if (session?.user.id === userId) return;
      requestId.current++;
      setShop(null);
      setSelected(null);
      stopPreview();
      onApplied({});
      onColorsChanged?.({});
      onClose();
    });
    return () => subscription.unsubscribe();
  }, [userId, onApplied, onColorsChanged, onClose, stopPreview]);

  const item = shop?.items.find((entry) => entry.id === selected) ?? null;
  const view: View = chosenView ?? (shop?.items.some((entry) => entry.owned) ? "owned" : "shop");
  const listed = shop?.items.filter((entry) => entry.owned === (view === "owned")) ?? [];
  const counts = { owned: shop?.items.filter((entry) => entry.owned).length ?? 0,
    shop: shop?.items.filter((entry) => !entry.owned).length ?? 0 };
  const monthName = `${Number(month.slice(5))}월`;
  const monthLabel = month === currentMonth ? `이번 달(${monthName})` : `${month.slice(0, 4)}년 ${monthName}`;
  const equipped = safeEquipped(shop?.equipped);
  const preview = { ...equipped, ...(item ? { [item.slot]: item.assetKey } : {}) };
  const previewScoops: Scoop[] = scoops.length ? scoops.slice(-2) : [{
    id: -1, variantId: null, articleId: 1, domain: "ai-security", domainLabel: "미리보기",
    date: dayKey(), title: "미리보기", summaryFirstLine: null, score: 1,
  }];
  const palettePreviewScoops = item?.slot === "palette" ? [{ ...previewScoops.at(-1)!,
    domain: previewDomain, domainLabel: DOMAIN_FLAVORS[previewDomain].label }] : previewScoops;
  const previewColors = item?.slot === "palette" && !item.owned ? SAMPLE_COLORS : draftColors;

  /** 지금 이 꾸미기를 살 수 있는지 — 판매 중이고 퀴즈로 받은 크레딧이 가격만큼 있어야 한다. */
  function canBuy(product: CosmeticItem) {
    return !!shop?.spendingEnabled && product.isActive && shop.spendableBalance >= product.price;
  }

  function showView(next: View, keepSelection = false) {
    stopPreview();
    setChosenView(next);
    setConfirming(false);
    setError("");
    if (!keepSelection) setSelected(null);
  }

  /** 탭 목록 키보드: 좌우 화살표·Home·End로 화면을 바꾸고 포커스도 옮긴다. */
  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const index = VIEWS.findIndex((entry) => entry.view === view);
    const target = event.key === "ArrowRight" ? VIEWS[(index + 1) % VIEWS.length]
      : event.key === "ArrowLeft" ? VIEWS[(index + VIEWS.length - 1) % VIEWS.length]
      : event.key === "Home" ? VIEWS[0] : event.key === "End" ? VIEWS.at(-1) : null;
    if (!target) return;
    event.preventDefault();
    showView(target.view);
    tabs.current[target.view]?.focus();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && !busy) { event.preventDefault(); onClose(); }
    if (event.key !== "Tab") return;
    const focusable = [...(dialog.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled),a[href],select:not(:disabled),[tabindex="0"]') ?? [])]
      .filter((node) => node.getAttribute("aria-hidden") !== "true");
    if (!focusable.length) return;
    const first = focusable[0], last = focusable.at(-1)!;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  async function purchase(product: CosmeticItem) {
    if (busy || !shop?.spendingEnabled || !product.isActive) return;
    setConfirming(false);
    stopPreview();
    setBusy(true);
    setError("");
    try {
      const response = await apiFetch("/api/credits/spend", { method: "POST",
        body: JSON.stringify({ itemId: product.id, catalogVersion: product.catalogVersion }) });
      const result = await response.json();
      if (!response.ok) {
        if (result?.error === "price_changed") {
          await load();
          setError("가격이 바뀌었어요. 새 가격을 확인하고 다시 선택해 주세요.");
        } else if (result?.error === "insufficient_credits") {
          await load();
          setError(`크레딧 ${result.shortfall}개가 더 필요해요.`);
        } else setError("구매하지 못했어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      const next = await load();
      if (!next?.ownedItems.includes(product.id)) throw new Error("purchase not reflected");
      onBalanceChanged();
      // 산 꾸미기는 보유 중 화면으로 옮겨 간다 — 고른 채로 두어 바로 적용할 수 있다.
      showView("owned", true);
    } catch {
      const next = await load();
      if (next?.ownedItems.includes(product.id)) { onBalanceChanged(); showView("owned", true); }
      else setError("구매 결과를 확인하지 못했어요. 다시 시도해 주세요.");
    } finally { setBusy(false); }
  }

  async function equip(slot: CosmeticSlot, itemId: string | null) {
    if (busy) return;
    setBusy(true);
    stopPreview();
    setError("");
    try {
      const result = await apiJson<{ userId: string; equipped: Equipped }>("/api/cosmetics/equip", {
        method: "POST", body: JSON.stringify({ slot, itemId, month }),
      });
      if (result.userId !== userId) throw new Error("account changed");
      onApplied(safeEquipped(result.equipped));
      if (slot === "music") window.dispatchEvent(new window.Event(MUSIC_EQUIPPED_EVENT));
      await load();
    } catch {
      setError("적용하지 못했어요. 보유한 꾸미기는 그대로예요. 다시 시도해 주세요.");
      await load();
    } finally { setBusy(false); }
  }

  async function saveColors() {
    if (busy || !item?.owned || item.slot !== "palette") return;
    setBusy(true);
    setError("");
    try {
      const result = await apiJson<{ userId: string; equipped: Equipped; scoopColors: ScoopColors }>(
        "/api/cosmetics/colors", { method: "POST", body: JSON.stringify({ colors: draftColors, month }) });
      if (result.userId !== userId) throw new Error("account changed");
      onApplied(safeEquipped(result.equipped));
      onColorsChanged?.(safeScoopColors(result.scoopColors));
      await load();
    } catch {
      setError("색을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/55" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onClose();
    }}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="shop-title" tabIndex={-1}
        onKeyDown={onKeyDown}
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-[#F9F6F0] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-2xl outline-none sm:rounded-[2rem]">
        <div className="flex items-start justify-between gap-3">
          <div><h2 id="shop-title" className="text-xl font-bold text-stone-950">내 콘 꾸미기</h2>
            <p className="mt-1 text-sm text-stone-600">{monthLabel} 콘에 적용돼요 · 배경음악은 모든 달에 함께 적용돼요</p></div>
          <button type="button" onClick={onClose} disabled={busy}
            className="min-h-11 rounded-full border border-stone-300 px-4 text-sm focus-visible:outline-2">닫기</button>
        </div>
        {!shop ? <div className="py-12 text-center text-sm text-stone-600" role="status">
          {error || "꾸미기 정보를 불러오는 중…"}
          {error && <button type="button" onClick={() => void load()} className="ml-2 underline">다시 시도</button>}
        </div> : <>
          <p className="mt-5 text-sm font-semibold text-stone-800" aria-live="polite">
            구매 가능 {shop.spendableBalance.toLocaleString("ko-KR")}크레딧
          </p>
          <p className="mt-1 text-xs text-stone-600">퀴즈를 풀어 받은 크레딧만 구매에 사용할 수 있어요.</p>
          {shop.spendableBalance !== shop.balance && <p className="mt-1 text-xs text-stone-600">
            전체 잔액 {shop.balance.toLocaleString("ko-KR")}크레딧
          </p>}
          <div role="tablist" aria-label="꾸미기 화면" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-stone-200/70 p-1">
            {VIEWS.map((entry) => <button key={entry.view} type="button" role="tab" id={`shop-tab-${entry.view}`}
              ref={(node) => { tabs.current[entry.view] = node; }}
              aria-selected={view === entry.view} aria-controls="shop-panel" tabIndex={view === entry.view ? 0 : -1}
              onClick={() => showView(entry.view)} onKeyDown={onTabKeyDown}
              className={`min-h-11 rounded-xl px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 ${
                view === entry.view ? "bg-white text-stone-950 shadow-sm" : "text-stone-600"}`}>
              {entry.label} <span className="font-normal tabular-nums">{counts[entry.view]}</span>
            </button>)}
          </div>
          <div role="tabpanel" id="shop-panel" aria-labelledby={`shop-tab-${view}`}>
          {listed.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-600">
            {view === "owned" ? <>
              <p>아직 산 꾸미기가 없어요.</p>
              <button type="button" onClick={() => { showView("shop"); tabs.current.shop?.focus(); }}
                className="mt-3 min-h-11 rounded-xl border border-stone-300 bg-white px-4 font-medium text-stone-900 focus-visible:outline-2">
                상점 둘러보기</button>
            </> : <p>모든 꾸미기를 모았어요. 보유 중 화면에서 골라 입혀 보세요.</p>}
          </div> : <>
          {item?.slot === "music" ? <div data-shop-preview className="mx-auto mt-3 max-w-sm">
            <ShopArtwork product={item} scoops={previewScoops} equipped={equipped} scoopColors={draftColors} />
          </div> : item?.slot === "bowl" ? <div data-shop-preview
            className="relative isolate mx-auto mt-3 aspect-3/2 max-w-md overflow-hidden rounded-3xl bg-[#f3efe7]">
            <BowlBackdrop scene={preview.background} />
            <div className="relative z-10 h-full"><ScoopBowl scoops={previewScoops} equipped={preview}
              scoopColors={draftColors} interactive={false} /></div>
          </div> : <div data-shop-preview className="relative isolate mt-3 overflow-hidden rounded-3xl bg-[#EDE9E0]">
            <ConeScene scene={preview.background} />
            <div className="relative z-10 mx-auto w-48"><ScoopCone scoops={palettePreviewScoops}
              equipped={preview} scoopColors={previewColors} interactive={false} /></div>
          </div>}
          <p className="mt-2 text-center text-xs text-stone-600">{item?.slot === "music" ?
            "음악은 미리듣고 고를 수 있어요 · 선택만으로 재생곡이 바뀌지 않아요" :
            item?.slot === "bowl" ? `미리보기 · ${BOWL_NOTE}` :
            "미리보기 · 선택만으로 적용되지 않아요"}</p>
          {view === "shop" && !shop.spendingEnabled && <p className="mt-4 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-950">
            꾸미기 구매를 준비 중이에요. 미리보기는 사용할 수 있어요.
          </p>}
          {item && <div className="mt-6 border-t border-stone-300 pt-5">
            <p className="font-semibold text-stone-900">{item.nameKo}</p>
            {item.slot === "bowl" && <p className="mt-1 text-xs text-stone-600">{BOWL_NOTE}</p>}
            {item.slot === "topping" && <p className="mt-1 text-xs text-stone-600">{isCoatingTopping(item.assetKey)
              ? "콘의 모든 스쿱에 입혀져요" : "가장 최근 스쿱에 올라가요"}</p>}
            {equipped[item.slot] === item.assetKey ? <p className="mt-2 text-sm text-stone-600">현재 적용 중이에요.</p> :
              item.owned ? <button type="button" onClick={() => void equip(item.slot, item.id)} disabled={busy}
                className="mt-3 min-h-12 w-full rounded-xl bg-stone-900 px-4 font-semibold text-white disabled:opacity-50">적용하기</button> :
              confirming && canBuy(item) ? <div className="mt-3 rounded-xl bg-white p-4 text-sm">
                <p>{item.nameKo}을(를) {item.price}크레딧으로 구매할까요? 구매 후 사용 가능한 크레딧은 {shop.spendableBalance - item.price}개예요.</p>
                <div className="mt-3 flex gap-2"><button type="button" onClick={() => void purchase(item)} disabled={busy}
                  className="min-h-11 flex-1 rounded-lg bg-stone-900 px-4 text-white disabled:opacity-50">구매 확인</button>
                  <button type="button" onClick={() => setConfirming(false)} className="min-h-11 rounded-lg border px-4">취소</button></div>
              </div> : <>
                {/* 구매 버튼은 살 수 없을 때도 미리보기 바로 아래에 둔다 — 눌러지지 않고, 이유를 바로 아래에 적는다. */}
                <button type="button" onClick={() => setConfirming(true)} disabled={busy || !canBuy(item)}
                  aria-describedby={canBuy(item) ? undefined : "shop-buy-reason"}
                  className="mt-3 min-h-12 w-full rounded-xl bg-stone-900 px-4 font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600">
                  {item.price}크레딧으로 구매</button>
                {!canBuy(item) && <div id="shop-buy-reason" className="mt-2 text-sm text-stone-700">
                  {!shop.spendingEnabled || !item.isActive ? <p>판매 준비 중이에요.</p> : <>
                    <p>구매 가능 크레딧 {item.price - shop.spendableBalance}개가 더 필요해요.</p>
                    <Link href="/" className="mt-2 inline-block underline">학습하러 가기</Link>
                  </>}
                </div>}
              </>}
          </div>}
          {item?.slot === "palette" && item.owned && <section className="mt-5 rounded-2xl border border-stone-200 bg-white p-4"
            aria-label="분야별 스쿱 색 설정">
            <h3 className="font-semibold text-stone-900">8개 분야별 색</h3>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">분야마다 색을 고르세요. 원래 색으로 되돌릴 수도 있어요.</p>
            <div className="mt-4 space-y-2">
              {Object.entries(DOMAIN_FLAVORS).map(([domain, flavor]) => {
                const key = domain as keyof ScoopColors;
                const chosen = draftColors[key];
                return <div key={domain} className={`flex items-center gap-2 rounded-xl border p-2 ${
                  previewDomain === key ? "border-stone-900" : "border-stone-200"}`}>
                  <button type="button" onClick={() => setPreviewDomain(key)}
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg text-left text-sm font-medium focus-visible:outline-2"
                    aria-pressed={previewDomain === key}>
                    <span className="size-6 shrink-0 rounded-full border border-stone-300"
                      style={{ backgroundColor: chosen ?? defaultScoopHex(domain) }} aria-hidden="true" />
                    {flavor.label}
                  </button>
                  <input type="color" value={chosen ?? defaultScoopHex(domain)}
                    aria-label={`${flavor.label} 색 고르기`}
                    onChange={(event) => { setPreviewDomain(key); setDraftColors((colors) => ({
                      ...colors, [key]: event.target.value.toUpperCase(),
                    })); }} disabled={busy}
                    className="size-11 shrink-0 cursor-pointer rounded-lg border border-stone-300 bg-white p-1" />
                  <button type="button" disabled={!chosen || busy}
                    onClick={() => { setPreviewDomain(key); setDraftColors((colors) => {
                      const next = { ...colors }; delete next[key]; return next;
                    }); }} className="min-h-11 shrink-0 rounded-lg px-2 text-xs text-stone-600 disabled:opacity-40">
                    원래 색
                  </button>
                </div>;
              })}
            </div>
            <button type="button" onClick={() => void saveColors()} disabled={busy}
              className="mt-4 min-h-12 w-full rounded-xl bg-stone-900 px-4 font-semibold text-white disabled:opacity-50">
              색 저장하고 적용
            </button>
          </section>}
          {slots.filter(({ slot }) => listed.some((entry) => entry.slot === slot))
            .map(({ slot, label }) => <section key={slot} className="mt-6" aria-label={label}>
            <div className="flex items-center justify-between"><h3 className="font-semibold text-stone-900">{label}</h3>
              {view === "owned" && equipped[slot] && <button type="button" onClick={() => void equip(slot, null)} disabled={busy}
                className="text-sm text-stone-600 underline disabled:opacity-50">기본으로 되돌리기</button>}</div>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {listed.filter((entry) => entry.slot === slot).map((product) => <div key={product.id}
                className={`rounded-2xl border bg-white p-2 ${selected === product.id ?
                  "border-stone-900 ring-1 ring-stone-900" : "border-stone-200"}`}>
                <button type="button" onClick={() => { stopPreview(); setSelected(product.id); setConfirming(false);
                  setError(""); if (dialog.current) dialog.current.scrollTop = 0; }}
                  aria-pressed={selected === product.id}
                  className="w-full rounded-xl text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900">
                  <ShopArtwork product={product} scoops={previewScoops} equipped={equipped}
                    scoopColors={draftColors} />
                  <span className="mt-2 block px-1 font-semibold leading-5 text-stone-900">{product.nameKo}</span>
                  <span className="mt-1 block px-1 pb-1 text-xs text-stone-600">{!product.owned ?
                    product.isActive ? `${product.price}크레딧` : "판매 준비 중" :
                    equipped[product.slot] === product.assetKey ? "적용 중" : "보유 중"}</span>
                </button>
                {product.slot === "music" && <button type="button" onClick={() => playPreview(product)}
                  aria-label={`${product.nameKo} ${previewingMusic === product.id ? "미리듣기 중지" : "15초 미리듣기"}`}
                  className="mt-1 min-h-11 w-full rounded-lg border border-stone-300 px-2 text-xs font-medium text-stone-800 focus-visible:outline-2">
                  {previewingMusic === product.id ? "■ 중지" : "▶ 15초 미리듣기"}
                </button>}
              </div>)}
            </div>
          </section>)}
          </>}
          </div>
          {busy && <p role="status" className="mt-3 text-sm text-stone-600">처리 중…</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
        </>}
      </div>
    </div>
  );
}
