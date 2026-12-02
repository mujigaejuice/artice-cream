/**
 * 노트북 내 콘의 보울을 어떤 색·무늬로 그릴지 정한다. 순수 함수라 서버·테스트·화면이 같은 값을 낸다.
 *
 * 실루엣(lib/bowl.ts의 bowlPaths)과 스쿱 배치는 디자인과 상관없이 같다 — 다른 것은 색과 앞면 무늬뿐이다.
 * 우선순위: 장착한 보울 상품 → (보울을 안 골랐고 코코아 콘이면) 코코아 보울 → 기본 유리 보울.
 * 코코아 콘을 이미 산 사람이 보울 상품이 생긴 뒤에도 보던 코코아 보울을 잃지 않게 한다.
 */
import { BOWL_FILL, BOWL_INNER, CONE_FILL, CONE_LATTICE, COCOA_DARK, COCOA_FILL, GLASS_FILL, GLASS_FLUTE, GLASS_INNER, GLASS_RIM,
  type Hsl } from "@/lib/color";
import type { COSMETIC_ASSETS, Equipped } from "@/lib/cosmetics";

/** 보울 슬롯 상품의 키 전부. 카탈로그(COSMETIC_ASSETS)에 보울 상품을 더하면 BOWL_DESIGNS에도 그림을 더해야 컴파일된다. */
export type BowlDesign = { [K in keyof typeof COSMETIC_ASSETS]: (typeof COSMETIC_ASSETS)[K] extends "bowl" ? K : never }[
  keyof typeof COSMETIC_ASSETS];
export type BowlPatternKind = "none" | "flutes" | "waffle" | "dots" | "stripes";
export type BowlLook = {
  key: "glass" | "cocoa" | BowlDesign;
  /** 앞면(스쿱 앞)과 안쪽 면(스쿱 뒤)의 채움색. 외곽선은 채움색에서 파생한다. */
  front: Hsl;
  inner: Hsl;
  pattern: BowlPatternKind;
  /** 무늬에 쓰는 색. 점은 차례로 돌려 쓰고, 줄무늬는 [0], [1]을 쓴다. */
  patternColors: Hsl[];
  /** 테두리를 따라 두르는 띠(와플의 말린 테두리, 도자기의 유약 선). 없으면 두르지 않는다. */
  rim?: Hsl;
};

/** 무늬 색은 스쿱 플레이버 계열이되, 크림색 앞면 위에서 읽히도록 한 단계 진하다. */
const STRAWBERRY: Hsl = { h: 342, s: 72, l: 76 };
const BLUEBERRY_RASPBERRY: Hsl = { h: 203, s: 62, l: 68 };
const PISTACHIO: Hsl = { h: 148, s: 44, l: 64 };

export const BOWL_DESIGNS: Record<BowlDesign, Omit<BowlLook, "key">> = {
  "waffle-bowl": { front: CONE_FILL, inner: { h: 30, s: 55, l: 60 }, pattern: "waffle", patternColors: [CONE_LATTICE],
    rim: { h: 30, s: 58, l: 62 } },
  "dot-ceramic-bowl": { front: { h: 40, s: 45, l: 97 }, inner: { h: 38, s: 30, l: 86 }, pattern: "dots",
    patternColors: [STRAWBERRY, BLUEBERRY_RASPBERRY, PISTACHIO], rim: { h: 205, s: 48, l: 72 } },
  "stripe-rim-bowl": { front: BOWL_FILL, inner: BOWL_INNER, pattern: "stripes", patternColors: [PISTACHIO, STRAWBERRY] },
};

const GLASS: BowlLook = { key: "glass", front: GLASS_FILL, inner: GLASS_INNER, pattern: "flutes", patternColors: [GLASS_FLUTE],
  rim: GLASS_RIM };
const COCOA: BowlLook = { key: "cocoa", front: COCOA_FILL, inner: COCOA_DARK, pattern: "none", patternColors: [] };

const isBowlDesign = (key: unknown): key is BowlDesign =>
  typeof key === "string" && Object.hasOwn(BOWL_DESIGNS, key);

/** `equipped`는 safeEquipped를 거친 값이면 알 수 없는 키가 이미 걸러져 있다. 여기서도 모르는 키는 무시한다. */
export function bowlLook(equipped: Equipped): BowlLook {
  const design = equipped.bowl;
  if (isBowlDesign(design)) return { key: design, ...BOWL_DESIGNS[design] };
  return equipped.cone === "cocoa-cone" ? COCOA : GLASS;
}
