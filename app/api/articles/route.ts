import { apiError, getRequestContext, json, preflight, serverTiming } from "@/lib/api";
import { decodeArchiveCursor, getArticleArchive } from "@/lib/article-archive";
import { getSourceRights } from "@/lib/content-rights";
import { getDomains, getLevels, selectedDomains } from "@/lib/feed";

/**
 * 아티클 탭 목록. `?domain=<분야 id>`(없거나 `all`이면 고른 분야 전체), `?cursor=`로
 * 이어 받는다. 홈 첫 화면(`/api/feed`)을 무겁게 하지 않으려고 따로 두고, 아티클 탭을
 * 눌렀을 때만 부른다. 횟수 게이트는 여기 없다 — 본문은 `/api/read/open`이 연다.
 */

export const dynamic = "force-dynamic";
export const OPTIONS = preflight;

export async function GET(request: Request) {
  const timing = serverTiming();
  const respond = (body: unknown, status = 200) => timing.apply(json(request, body, { status }));
  const { user, supabase } = await timing.measure("auth", () => getRequestContext(request));
  if (!user) return timing.apply(apiError(request, "unauthenticated", 401));

  const params = new URL(request.url).searchParams;
  const cursor = decodeArchiveCursor(params.get("cursor"));
  if (cursor === "invalid") return timing.apply(apiError(request, "invalid cursor", 400));

  const [allDomains, levels, sources] = await timing.measure("base", () => Promise.all([
    getDomains(supabase),
    getLevels(supabase, user.id),
    getSourceRights(supabase),
  ]));
  if (levels.size === 0) return respond({ status: "onboarding" });

  // 고른 분야 안에서만 고를 수 있다. 다른 분야 id는 조용히 비우지 않고 거절한다.
  const selected = selectedDomains(allDomains, levels);
  const domainParam = params.get("domain");
  let domains = selected;
  if (domainParam !== null && domainParam !== "all") {
    domains = selected.filter((domain) => String(domain.id) === domainParam);
    if (domains.length === 0) return timing.apply(apiError(request, "unknown domain", 400));
  }

  try {
    const page = await timing.measure("archive", () =>
      getArticleArchive(supabase, user.id, domains, levels, { cursor, sources }));
    return respond({ status: "ok", ...page });
  } catch {
    return timing.apply(apiError(request, "articles temporarily unavailable", 503));
  }
}
