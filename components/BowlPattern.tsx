import { useId } from "react";

import { BOWL_CX, BOWL_DEPTH, BOWL_RIM_RX, BOWL_RIM_RY, BOWL_RIM_Y } from "@/lib/bowl";
import type { BowlLook } from "@/lib/bowl-look";
import { hslStr } from "@/lib/color";

/**
 * 물방울 줄: 테두리 아래 거리, 점 개수, 반지름. 점은 가운데 기준 좌우 대칭이고 둘째 줄은 반 칸 어긋난다.
 * 테두리 앞쪽 호를 따라 내려 놓아서, 가운데와 양끝에서 테두리와의 거리가 같다. 모두 몸통 안(외곽선 포함)에 든다.
 */
const DOT_SPACING = 38;
const DOT_ROWS = [{ below: 20, count: 9, r: 6.5 }, { below: 42, count: 8, r: 6 }, { below: 64, count: 5, r: 5.5 }];

/** 유리의 세로 홈이 테두리에서 내려오는 가로 위치(테두리 반폭에 대한 비율). */
const FLUTE_OFFSETS = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];

/** 테두리 앞쪽 호의 높이(가운데에서 가장 낮다). */
const rimY = (x: number) =>
  BOWL_RIM_Y + BOWL_RIM_RY * Math.sqrt(Math.max(0, 1 - ((x - BOWL_CX) / BOWL_RIM_RX) ** 2));

/** 테두리 앞쪽 호를 offset만큼 아래로 내린 호. */
const rimArc = (offset: number) => `M ${BOWL_CX - BOWL_RIM_RX} ${BOWL_RIM_Y + offset} ` +
  `A ${BOWL_RIM_RX} ${BOWL_RIM_RY} 0 0 0 ${BOWL_CX + BOWL_RIM_RX} ${BOWL_RIM_Y + offset}`;

/**
 * 보울 앞면 위 무늬. 앞면 path(frontPath)로 잘라서 보울 밖으로 새지 않고, 스쿱 뒤가 아니라 앞면에만 그려
 * 맨 아랫줄 스쿱을 덮지 않는다. 좌표는 보울 장면 viewBox 단위다. 외곽선은 ScoopBowl이 무늬 위에 다시 긋는다.
 */
export function BowlPattern({ look, frontPath }: { look: BowlLook; frontPath: string }) {
  const clipId = `ac-bowl-pattern-${useId().replace(/:/g, "")}`;
  if (look.pattern === "none") return null;
  const left = BOWL_CX - BOWL_RIM_RX, right = BOWL_CX + BOWL_RIM_RX;
  const top = BOWL_RIM_Y, bottom = BOWL_RIM_Y + BOWL_DEPTH;
  const color = (i: number) => hslStr(look.patternColors[i % look.patternColors.length]);

  let marks: React.ReactNode = null;
  if (look.pattern === "flutes") {
    // 테두리 앞쪽 호에서 몸통 바닥 쪽으로 모이는 세로 홈 일곱 줄과, 그 위의 흰 반사광 두 줄(평면 도형).
    marks = <>
      {FLUTE_OFFSETS.map((t) => {
        const x0 = BOWL_CX + t * BOWL_RIM_RX;
        return <path key={t} data-glass="flute" fill="none" stroke={color(0)} strokeWidth={3}
          d={`M ${x0} ${rimY(x0) + 6} Q ${BOWL_CX + t * BOWL_RIM_RX * 1.02} ${top + BOWL_DEPTH * 0.75} ${BOWL_CX + t * BOWL_RIM_RX * 0.45} ${bottom - 4}`} />;
      })}
      <path data-glass="shine" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity=".85"
        d={`M ${BOWL_CX - 158} ${top + 30} Q ${BOWL_CX - 160} ${top + 62} ${BOWL_CX - 118} ${top + 84}`} />
      <path data-glass="shine" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity=".7"
        d={`M ${BOWL_CX + 150} ${top + 34} Q ${BOWL_CX + 148} ${top + 50} ${BOWL_CX + 136} ${top + 62}`} />
    </>;
  } else if (look.pattern === "waffle") {
    // +45°·-45° 직선을 가로 24 간격으로 — 콘의 격자와 같은 무늬다. 위에는 말린 테두리 띠를 두른다.
    const diagonal = [] as string[];
    for (let c = left - bottom; c <= right - top; c += 24) diagonal.push(`M ${c + top} ${top} L ${c + bottom} ${bottom}`);
    for (let s = left + top; s <= right + bottom; s += 24) diagonal.push(`M ${s - top} ${top} L ${s - bottom} ${bottom}`);
    marks = <path d={diagonal.join(" ")} fill="none" stroke={color(0)} strokeWidth={3} />;
  } else if (look.pattern === "dots") {
    const dots: React.ReactNode[] = [];
    DOT_ROWS.forEach(({ below, count, r }, row) => {
      for (let i = 0; i < count; i++) {
        const x = BOWL_CX + (i - (count - 1) / 2) * DOT_SPACING;
        dots.push(<circle key={`${row}-${i}`} cx={x} cy={Math.round((rimY(x) + below) * 10) / 10} r={r}
          fill={color(i + row)} />);
      }
    });
    marks = <>{dots}</>;
  } else {
    // 테두리 아래 굵은 피스타치오 띠와 가는 딸기 줄.
    marks = <>
      <path d={rimArc(13)} fill="none" stroke={color(0)} strokeWidth={10} />
      <path d={rimArc(26)} fill="none" stroke={color(1)} strokeWidth={4.5} />
    </>;
  }

  return (
    <g data-bowl-pattern={look.pattern} clipPath={`url(#${clipId})`}>
      <defs><clipPath id={clipId}><path d={frontPath} /></clipPath></defs>
      {marks}
      {look.rim && <path d={rimArc(look.pattern === "waffle" ? 5 : look.pattern === "flutes" ? 6 : 7)} fill="none"
        stroke={hslStr(look.rim)} strokeWidth={look.pattern === "waffle" ? 12 : look.pattern === "flutes" ? 8 : 3} />}
    </g>
  );
}
