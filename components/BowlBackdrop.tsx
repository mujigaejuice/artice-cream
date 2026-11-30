import { SceneArt, isSceneKey } from "@/components/SceneArt";

/**
 * 보울 장면 뒤 배경(가로 600×400) — ConeScene과 같은 네 장소를 SceneArt가 가로 구도로 그린다.
 * 고른 스쿱이 나오는 오른쪽 가운데에는 눈에 띄는 요소를 두지 않는다.
 */
export function BowlBackdrop({ scene }: { scene: string | undefined }) {
  if (!isSceneKey(scene)) return null;
  return <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 600 400"
    preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <SceneArt scene={scene} width={600} height={400} />
  </svg>;
}
