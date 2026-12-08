"use client";

import {
  CHERRY_FILL,
  CHERRY_GLINT,
  CHERRY_STEM,
  customScoopShade,
  formatDate,
  highlightColor,
  hslStr,
  markColor,
  outlineColor,
  scoopShade,
} from "@/lib/color";
import {
  CHERRY,
  GLINTS,
  HIGHLIGHT,
  LINE,
  R,
  SCOOP_BOTTOM,
  SCOOP_DOME,
  WAVE_MARKS,
  cherryStemPath,
  du,
  waveMarkPath,
} from "@/lib/cone";
import { ScoopTopping, isCoatingTopping, isToppingKey } from "@/components/ScoopTopping";
import type { Scoop } from "@/lib/feed";
import type { Equipped, ScoopColors } from "@/lib/cosmetics";

/**
 * 스쿱 한 개의 그림. 콘(ScoopCone)과 보울(ScoopBowl)이 같이 쓴다 — 실루엣, 색 계산,
 * 팔레트, 질감, 토핑이 어디서나 같아야 한다. 배치(transform)와 고르기·도착 처리는 부모가 맡는다.
 *
 * 외곽선·하이라이트·물결 자국은 모두 채움색에서 파생한다(outlineColor 등).
 */

/** 선택/포커스 링 — 스쿱이 원이 아니라 납작해서 타원으로 감싼다. */
const RING_CY = ((-SCOOP_DOME + SCOOP_BOTTOM) / 2) * R;
const RING_RX = R * 1.16;
const RING_RY = ((SCOOP_DOME + SCOOP_BOTTOM) / 2) * R * 1.16;

/** 구름 실결 리본 — 돔과 같은 방향으로 휜 초승달 모양이라 양 끝이 가늘게 빠진다. */
const CLOUD_RIBBONS = [
  "M-23 -10C-16 -21-3 -25 9 -22S25 -13 27 -6C22 -12 13 -17.5 3 -17.6S-15 -15-23 -10Z",
  "M-33 8C-24 -4-9 -9 5 -6S23 3 33 5C24 1 14 -2.5 4 -1.6S-21 1-33 8Z",
];

/** 젤라또 능선 — 오른쪽 아래를 중심으로 조금씩 어긋나게 겹친 호 셋(주걱 자국). 원 밖은 clipPath가 자른다. */
const GELATO_RIDGES = ([[12, 20, 15], [16, 23, 27], [11, 27, 40]] as const).map(([cx, cy, r]) => {
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  };
  return `M ${at(172)} A ${r} ${r} 0 0 1 ${at(292)}`;
});

export function ScoopArt({ scoop, appearance, chosenColors, d, clipId, gradientId, gelato, focused, selected, crowned }: {
  scoop: Scoop;
  appearance: Equipped;
  chosenColors: ScoopColors;
  /** 스쿱 실루엣 경로(기본 또는 젤라토). */
  d: string;
  clipId: string;
  gradientId: string;
  gelato: boolean;
  focused: boolean;
  selected: boolean;
  /** 얹는 토핑·기본 체리를 올리는 스쿱(콘·보울 모두 가장 최근 스쿱). */
  crowned: boolean;
}) {
  const original = scoopShade(scoop.domain, scoop.date, scoop.articleId);
  const base = appearance.palette === "berry-palette"
    ? customScoopShade(scoop.domain, scoop.date, scoop.articleId, chosenColors[scoop.domain as keyof ScoopColors])
    : original;
  const fill = hslStr(base);
  const ink = hslStr(outlineColor(base));
  const glow = hslStr(highlightColor(base));
  const mark = hslStr(markColor(base));
  const cherryInk = hslStr(outlineColor(CHERRY_FILL));

  return (
    <>
      {gelato && <defs><linearGradient id={gradientId} x1="12%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stopColor={glow} />
        <stop offset="45%" stopColor={fill} />
        <stop offset="100%" stopColor={mark} />
      </linearGradient></defs>}
      {/* 선택 표시는 스택에서 빠져나온 것 자체다(화면구성.md §4-2) — 링은 없앴다.
          키보드 포커스 링(점선)만 남긴다: 훑을 때 위치를 알 방법이 그것뿐이라서. */}
      {focused && !selected && (
        <ellipse
          cx={0}
          cy={RING_CY}
          rx={RING_RX}
          ry={RING_RY}
          fill="none"
          stroke={ink}
          strokeWidth={2}
          strokeDasharray="5 5"
        />
      )}

      {/* 본체는 기본 도안의 단색. 선택한 질감은 도형 안에서만 보인다. */}
      <path d={d} fill={fill} />
      {gelato && <path d={d} fill={`url(#${gradientId})`} opacity=".42" />}

      {/* 구름 실결: 돔을 따라 휘는 크림빛 리본 둘. 리본 아래 옅은 그늘이 있어 결이 도드라져 보인다. */}
      {appearance.texture === "cloud-swirl" && <g clipPath={`url(#${clipId})`}>
        {CLOUD_RIBBONS.map((ribbon, i) => <g key={i}>
          <path d={ribbon} fill={mark} opacity=".24" transform="translate(0.6 2.4)" />
          <path d={ribbon} fill="#FFFDF8" opacity=".9" />
        </g>)}
      </g>}
      {/* 젤라또 결: 주걱으로 긁어 담은 결. 오른쪽 아래를 중심으로 겹친 능선마다 위는 밝고(빛) 아래는 그늘이다. */}
      {gelato && <g clipPath={`url(#${clipId})`} fill="none" strokeLinecap="round">
        {GELATO_RIDGES.map((ridge, i) => <g key={i}>
          <path d={ridge} stroke={mark} strokeWidth="7" opacity=".3" transform="translate(1.6 2.6)" />
          <path d={ridge} stroke={glow} strokeWidth="3.2" opacity=".85" />
        </g>)}
      </g>}

      {/* 빛은 왼쪽 위에서 온다 — 돔의 큰 하이라이트와 로브의 윤기가 한 광원이다. */}
      {!gelato && <ellipse
        cx={0}
        cy={0}
        rx={du(HIGHLIGHT.rx)}
        ry={du(HIGHLIGHT.ry)}
        fill={glow}
        transform={`translate(${du(HIGHLIGHT.x)} ${du(HIGHLIGHT.y)}) rotate(${HIGHLIGHT.rot})`}
      />}
      {!gelato && GLINTS.map((g, gi) => (
        <ellipse
          key={gi}
          cx={0}
          cy={0}
          rx={du(g.rx)}
          ry={du(g.ry)}
          fill={glow}
          transform={`translate(${du(g.x)} ${du(g.y)}) rotate(${g.rot})`}
        />
      ))}

      {/* 물결 자국 — 이 셋이 있어야 바닥 로브가 물결로 읽힌다. */}
      {!gelato && WAVE_MARKS.map((m, mi) => (
        <path
          key={mi}
          d={waveMarkPath(m)}
          fill="none"
          stroke={mark}
          strokeWidth={du(m.w)}
          strokeLinecap="round"
        />
      ))}

      {/* 외곽선은 맨 위에 — 도안도 자국과 윤기가 선을 넘지 않는다. */}
      <path
        d={d}
        fill="none"
        stroke={ink}
        strokeWidth={LINE}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* 드리즐·스프링클은 모든 스쿱에 입힌다 — 위 스쿱이 아래 스쿱의 윗부분을 덮어 흘러내린 자리만 보인다.
          가장 최근 스쿱: 얹는 토핑을 샀으면 그 토핑, 아니면 체리. 빠져나와도 따라간다. */}
      {isToppingKey(appearance.topping) && (crowned || isCoatingTopping(appearance.topping)) &&
        <ScoopTopping kind={appearance.topping} clipId={clipId} shadow={mark} />}
      {crowned && (!appearance.topping || isCoatingTopping(appearance.topping)) && (
        <>
          <circle
            cx={0}
            cy={du(CHERRY.cy)}
            r={du(CHERRY.r)}
            fill={hslStr(CHERRY_FILL)}
            stroke={cherryInk}
            strokeWidth={du(CHERRY.line)}
          />
          {/* 줄기는 체리 위로 지나간다 — 도안에서 체리 안쪽까지 들어와 있다. */}
          <path
            d={cherryStemPath()}
            fill="none"
            stroke={hslStr(CHERRY_STEM)}
            strokeWidth={du(CHERRY.stem.w)}
            strokeLinecap="round"
          />
          <circle
            cx={du(CHERRY.glint.x)}
            cy={du(CHERRY.cy + CHERRY.glint.y)}
            r={du(CHERRY.glint.r)}
            fill={hslStr(CHERRY_GLINT)}
          />
        </>
      )}

      <title>{`${scoop.domainLabel} — ${scoop.title} (${formatDate(scoop.date)})`}</title>
    </>
  );
}
