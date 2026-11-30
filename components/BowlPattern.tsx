import { useId } from "react";

import { BOWL_CX, BOWL_DEPTH, BOWL_RIM_RX, BOWL_RIM_RY, BOWL_RIM_Y } from "@/lib/bowl";
import type { BowlLook } from "@/lib/bowl-look";
import { hslStr } from "@/lib/color";

/** 물방울 줄: 테두리 아래 높이와 점 개수. 점은 가운데 기준 좌우 대칭이고 둘째 줄은 반 칸 어긋난다. 모두 몸통 안(외곽선 포함)에 든다. */
const DOT_SPACING = 36;
const DOT_ROWS = [{ below: 26, count: 9 }, { below: 44, count: 8 }];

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
  if (look.pattern === "waffle") {
    // +45°·-45° 직선을 가로 22 간격으로 — 콘의 격자와 같은 무늬다.
    const diagonal = [] as string[];
    for (let c = left - bottom; c <= right - top; c += 22) diagonal.push(`M ${c + top} ${top} L ${c + bottom} ${bottom}`);
    for (let s = left + top; s <= right + bottom; s += 22) diagonal.push(`M ${s - top} ${top} L ${s - bottom} ${bottom}`);
    marks = <path d={diagonal.join(" ")} fill="none" stroke={color(0)} strokeWidth={3} />;
  } else if (look.pattern === "dots") {
    const dots: React.ReactNode[] = [];
    DOT_ROWS.forEach(({ below, count }, row) => {
      for (let i = 0; i < count; i++) {
        const x = BOWL_CX + (i - (count - 1) / 2) * DOT_SPACING;
        dots.push(<circle key={`${row}-${i}`} cx={x} cy={top + below} r={5} fill={color(i + row)} />);
      }
    });
    marks = <>{dots}</>;
  } else {
    // 테두리 앞쪽 호를 12, 24 아래로 내린 두 줄.
    marks = <>{[12, 24].map((offset, i) => (
      <path key={offset} d={`M ${left} ${top + offset} A ${BOWL_RIM_RX} ${BOWL_RIM_RY} 0 0 0 ${right} ${top + offset}`}
        fill="none" stroke={color(i)} strokeWidth={6} />
    ))}</>;
  }

  return (
    <g data-bowl-pattern={look.pattern} clipPath={`url(#${clipId})`}>
      <defs><clipPath id={clipId}><path d={frontPath} /></clipPath></defs>
      {marks}
    </g>
  );
}
