/** Real route handlers with isolated Supabase HTTP responses. */
import assert from "node:assert/strict";

async function main() {
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://shop-test.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "public-test", SUPABASE_SERVICE_ROLE_KEY: "private-test" });
  const originalFetch = globalThis.fetch;
  const user = "11111111-1111-4111-8111-111111111111";
  let signedIn = true;
  let balance = 160;
  let spendableBalance = 160;
  let owned = false;
  let ownsPalette = false;
  let equipped: Record<string,string> = {};
  const months: Record<string, unknown[]> = { get_shop_snapshot: [], equip_cosmetic: [], set_scoop_colors: [] };
  let monthRejected = false;
  const product = { id: "sugar-stars", slot: "topping", nameKo: "설탕 별 토핑", price: 150,
    assetKey: "sugar-stars", catalogVersion: 1, isActive: true };
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    assert.equal(url.origin, "https://shop-test.invalid");
    if (url.pathname === "/auth/v1/user") return signedIn
      ? Response.json({ id: user, is_anonymous: false }) : Response.json({}, { status: 401 });
    const body = JSON.parse(String(init?.body));
    assert.equal(body.p_user_id, user, "RPC must use verified account");
    const rpc = url.pathname.split("/").pop()!;
    months[rpc]?.push(body.p_month);
    if (monthRejected && rpc !== "get_shop_snapshot") return Response.json({ error: "invalid_month" });
    if (rpc === "get_shop_snapshot") return Response.json({ balance: String(balance),
      spendableBalance: String(spendableBalance),
      spendingEnabled: true, items: [{ ...product, owned }],
      ownedItems: owned ? [product.id] : [], equipped });
    if (rpc === "spend_credits") {
      assert.equal(body.p_item_id, product.id);
      if (owned) return Response.json({ status: "already_owned", itemId: product.id, balance, spendableBalance });
      if (body.p_catalog_version !== 1) return Response.json({ error: "price_changed", price: 150, catalogVersion: 1 });
      if (spendableBalance < product.price) return Response.json({ error: "insufficient_credits", balance,
        spendableBalance, shortfall: 150-spendableBalance });
      owned = true; balance -= product.price; spendableBalance -= product.price;
      return Response.json({ status: "purchased", itemId: product.id, balance, spendableBalance });
    }
    if (rpc === "set_scoop_colors") {
      if (!ownsPalette) return Response.json({ error: "item_not_owned" });
      equipped = { ...equipped, palette: "berry-palette" };
      return Response.json({ status: "saved", equipped, scoopColors: body.p_colors });
    }
    assert.equal(rpc, "equip_cosmetic");
    if (body.p_item_id && !owned) return Response.json({ error: "item_not_owned" });
    if (body.p_item_id && body.p_slot !== "topping") return Response.json({ error: "wrong_slot" });
    equipped = body.p_item_id ? { [body.p_slot]: body.p_item_id } : {};
    return Response.json({ status: "equipped", equipped });
  };
  const request = (path: string, body?: unknown) => new Request(`https://app.invalid${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: "Bearer fixture", Origin: "http://localhost:3000" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  try {
    const { GET: shop } = await import("../app/api/shop/route");
    const { POST: spend } = await import("../app/api/credits/spend/route");
    const { POST: equip } = await import("../app/api/cosmetics/equip/route");
    const { POST: colors } = await import("../app/api/cosmetics/colors/route");
    let response = await shop(request("/api/shop"));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal((await response.json()).balance, 160);
    assert.equal((await (await shop(request("/api/shop"))).json()).spendableBalance, 160);
    assert.equal((await spend(request("/api/credits/spend", { itemId: "x", catalogVersion: 0 }))).status, 400);
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "wrong", itemId: null }))).status, 400);
    assert.equal((await (await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: product.id }))).json()).error, "item_not_owned");
    assert.equal((await spend(request("/api/credits/spend", { itemId: product.id, catalogVersion: 2 }))).status, 409);
    response = await spend(request("/api/credits/spend", { itemId: product.id, catalogVersion: 1 }));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).balance, 10);
    assert.equal((await (await spend(request("/api/credits/spend", { itemId: product.id, catalogVersion: 1 }))).json()).status, "already_owned");
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "cone", itemId: product.id }))).status, 409);
    assert.equal((await (await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: product.id }))).json()).equipped.topping, product.id);
    assert.deepEqual((await (await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null }))).json()).equipped, {});
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "music", itemId: null }))).status, 200);
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "texture", itemId: null }))).status, 200);
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "bowl", itemId: null }))).status, 200);
    assert.equal((await colors(request("/api/cosmetics/colors", { colors: { unknown: "#123456" } }))).status, 400);
    assert.equal((await colors(request("/api/cosmetics/colors", { colors: { cloud: "red" } }))).status, 400);
    assert.equal((await colors(request("/api/cosmetics/colors", { colors: { cloud: "#123456" } }))).status, 403);
    ownsPalette = true;
    const savedColors = await colors(request("/api/cosmetics/colors", { colors: { cloud: "#123456" } }));
    assert.equal(savedColors.status, 200);
    assert.deepEqual((await savedColors.json()).scoopColors, { cloud: "#123456" });
    assert.equal((await (await shop(request("/api/shop"))).json()).ownedItems[0], product.id);
    owned = false;
    balance = 500;
    spendableBalance = 10;
    const adjustmentOnly = await (await shop(request("/api/shop"))).json();
    assert.equal(adjustmentOnly.balance, 500);
    assert.equal(adjustmentOnly.spendableBalance, 10);
    response = await spend(request("/api/credits/spend", { itemId: product.id, catalogVersion: 1 }));
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { error: "insufficient_credits", balance: 500,
      spendableBalance: 10, shortfall: 140 });
    // 콘 하나 = 한 달: 상점은 고른 달의 꾸미기를 읽고, 적용·색 저장도 그 달에 한다. 달이 없으면 이번 달(KST).
    const { dayKey } = await import("../lib/day");
    const thisMonth = dayKey().slice(0, 7);
    for (const key of Object.keys(months)) months[key] = [];
    assert.equal((await shop(request("/api/shop?month=2026-10"))).status, 200);
    assert.equal((await shop(request("/api/shop"))).status, 200);
    assert.deepEqual(months.get_shop_snapshot, ["2026-10", thisMonth]);
    for (const bad of ["2026-13", "x", ""]) {
      assert.equal((await shop(request(`/api/shop?month=${bad}`))).status, 400, `shop month ${bad}`);
      assert.equal((await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null, month: bad }))).status, 400);
      assert.equal((await colors(request("/api/cosmetics/colors", { colors: {}, month: bad }))).status, 400);
    }
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null, month: 202610 }))).status, 400);
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null, month: "2026-10" }))).status, 200);
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null }))).status, 200);
    assert.deepEqual(months.equip_cosmetic, ["2026-10", thisMonth]);
    assert.equal((await colors(request("/api/cosmetics/colors", { colors: {}, month: "2026-09" }))).status, 200);
    assert.deepEqual(months.set_scoop_colors, ["2026-09"]);
    monthRejected = true;
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null, month: thisMonth }))).status, 400,
      "a month the database refuses (future) is a bad request");
    assert.equal((await colors(request("/api/cosmetics/colors", { colors: {}, month: thisMonth }))).status, 400);
    monthRejected = false;
    signedIn = false;
    assert.equal((await shop(request("/api/shop"))).status, 401);
    assert.equal((await spend(request("/api/credits/spend", { itemId: product.id, catalogVersion: 1 }))).status, 401);
    assert.equal((await equip(request("/api/cosmetics/equip", { slot: "topping", itemId: null }))).status, 401);
    assert.equal((await colors(request("/api/cosmetics/colors", { colors: {} }))).status, 401);
    console.log("PASS shop API identity binding, purchase recovery, equip and errors");
  } finally { globalThis.fetch = originalFetch; }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
