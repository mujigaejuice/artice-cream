import { apiError, getRequestContext, json, preflight } from "@/lib/api";
import { getDomains, getScoopMonths, getScoops } from "@/lib/feed";
import { dayKey, isMonthKey } from "@/lib/day";
import { safeEquipped, safeScoopColors } from "@/lib/cosmetics";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * 콘 탭 데이터 (앱출시.md §2 — `app/(tabs)/cone/page.tsx`의 서버 쿼리가 여기로 왔다).
 *
 * 스쿱에 필요한 건 전부 getScoops가 조인해 온다(variantId·title·score). 선택
 * 상태로는 이걸 다시 부르지 않는다 — ConeBoard가 History API로 처리한다.
 * 그 달 콘의 꾸미기(equipped·scoopColors)도 같이 보낸다 — 꾸미기는 달마다 다르다.
 */

export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

/**
 * 그 달 콘의 꾸미기. 읽기 전용이라 GET으로 부른다. 못 읽으면 기본 콘으로 그리도록 비워 둔다 —
 * 꾸미기 때문에 학습 기록까지 못 보게 하지는 않는다.
 */
async function getConeLook(admin: ReturnType<typeof createAdminClient>, userId: string, month: string) {
  try {
    const { data, error } = await admin.rpc("get_cosmetic_state", { p_user_id: userId, p_month: month }, { get: true });
    if (error || !data || typeof data !== "object") return {};
    return { equipped: safeEquipped(data.equipped), scoopColors: safeScoopColors(data.scoopColors) };
  } catch {
    return {};
  }
}

export async function GET(request: Request) {
  const { user, supabase } = await getRequestContext(request);
  if (!user) return json(request, { status: "onboarding" });

  // 정책.md §1 — 콘 하나 = 한 달. month가 없으면 이번 달.
  const month = new URL(request.url).searchParams.get("month") ?? undefined;
  if (month !== undefined && !isMonthKey(month)) return apiError(request, "invalid month", 400);

  // 본문 공개 권한은 유지하고 본인의 학습 기록만 복원한다.
  // user.id는 검증된 토큰에서 얻는다. 요청에 들어온 userId는 사용하지 않는다.
  const admin = createAdminClient();
  try {
    const [domains, scoops, months, look] = await Promise.all([
      getDomains(supabase),
      getScoops(admin, user.id, month),
      getScoopMonths(admin, user.id),
      getConeLook(admin, user.id, month ?? dayKey().slice(0, 7)),
    ]);

    return json(request, { status: "ok", userId: user.id, domains, scoops, months, ...look });
  } catch {
    return apiError(request, "저장한 학습 기록을 불러오지 못했어요.", 503);
  }
}
