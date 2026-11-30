import { apiError, getRequestContext, json, preflight } from "@/lib/api";
import { monthKey } from "@/lib/day";
import { createAdminClient } from "@/lib/supabase/admin";

/** A saved scoop is a separate, idempotent transition after grading. */
export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

export async function POST(request: Request) {
  const { user } = await getRequestContext(request);
  if (!user) return apiError(request, "unauthenticated", 401);
  let body: unknown;
  try { body = await request.json(); }
  catch { return apiError(request, "invalid body", 400); }
  const articleId = (body && typeof body === "object" && !Array.isArray(body))
    ? (body as Record<string, unknown>).articleId : null;
  if (!Number.isSafeInteger(articleId) || Number(articleId) <= 0) {
    return apiError(request, "invalid body", 400);
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("save_article_progress", {
      p_user_id: user.id,
      p_article_id: articleId,
    });
    if (error || !data || typeof data !== "object") throw error ?? new Error("Invalid save result");
    if (typeof data.error === "string") {
      return apiError(request, data.error, data.error === "not found" ? 404 :
        data.error === "not completed" ? 409 : data.error === "unauthenticated" ? 401 : 503);
    }
    if (data.ok !== true || data.saved !== true || !Number.isSafeInteger(data.scoopId)) {
      throw new Error("Invalid save result");
    }
    // 스쿱은 completed_at(채점한 달)의 콘에 들어간다(정책.md §1). 지난 달에 푼 글이면
    // 결과 화면이 그 달 콘을 열어야 스쿱이 보인다. 못 읽어도 저장은 이미 끝났으니 month만 뺀다.
    const { data: row } = await admin.from("user_article_progress").select("completed_at")
      .eq("id", data.scoopId).eq("user_id", user.id).maybeSingle();
    const month = typeof row?.completed_at === "string" ? monthKey(row.completed_at) : null;
    return json(request, month ? { ...data, month } : data);
  } catch {
    return apiError(request, "saving temporarily unavailable", 503);
  }
}
