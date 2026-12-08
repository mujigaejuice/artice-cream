import { apiError, getRequestContext, json, preflight } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { requestedConeMonth, type ShopSnapshot } from "@/lib/cosmetics";

export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

export async function GET(request: Request) {
  const { user } = await getRequestContext(request);
  if (!user) return apiError(request, "unauthenticated", 401);
  // 콘 하나 = 한 달 — 고른 달의 꾸미기를 읽는다. 없으면 이번 달.
  const month = requestedConeMonth(new URL(request.url).searchParams.get("month") ?? undefined);
  if (!month) return apiError(request, "invalid_month", 400);
  try {
    const { data, error } = await createAdminClient().rpc("get_shop_snapshot", { p_user_id: user.id, p_month: month });
    if (error || !data || typeof data !== "object") throw error ?? new Error("Invalid shop snapshot");
    const balance = BigInt(data.balance);
    const spendableBalance = BigInt(data.spendableBalance);
    if (balance < 0n || balance > BigInt(Number.MAX_SAFE_INTEGER) ||
        spendableBalance < 0n || spendableBalance > balance ||
        !Array.isArray(data.items) || !Array.isArray(data.ownedItems) ||
        !data.equipped || typeof data.equipped !== "object" ||
        typeof data.spendingEnabled !== "boolean") throw new Error("Invalid shop snapshot");
    const snapshot: ShopSnapshot = { ...data, userId: user.id, balance: Number(balance),
      spendableBalance: Number(spendableBalance) };
    return json(request, snapshot);
  } catch {
    return apiError(request, "shop_unavailable", 503);
  }
}
