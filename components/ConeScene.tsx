import { SceneArt, isSceneKey } from "@/components/SceneArt";
import { VB_W, coneHeight } from "@/lib/cone";

const SCENE_W = 360, SCENE_H = 480;

/**
 * 콘 뒤 배경(세로 360×480). 그림은 SceneArt가 보울 배경과 같이 그린다.
 *
 * scoopCount를 주면 콘 상자 비율에 맞춰 장면 위쪽(하늘·벽)을 늘린다. 주지 않으면 360×480을 꽉 채워
 * 자르는데(slice), 스쿱이 많아 콘이 길어지면 장면이 확대되며 양옆의 달·창·가로등이 잘려 나갔다.
 */
export function ConeScene({ scene, scoopCount }: { scene: string | undefined; scoopCount?: number }) {
  if (!isSceneKey(scene)) return null;
  const extend = scoopCount == null ? 0
    : Math.max(0, Math.round((SCENE_W * coneHeight(scoopCount)) / VB_W) - SCENE_H);
  return <svg className="pointer-events-none absolute inset-0 h-full w-full rounded-3xl"
    viewBox={`0 ${-extend} ${SCENE_W} ${SCENE_H + extend}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <SceneArt scene={scene} width={SCENE_W} height={SCENE_H} extendTop={extend} />
  </svg>;
}
