import { gemFor } from '../content/moduleGem'
import { ANGER_TILE_BY_MODULE, INK_TILE_BY_MOTIF } from '../content/editorialVisuals'
import { EditorialArtwork } from './EditorialArtwork'

// 가로 행의 세로 포스터 카드 — 젬(위) + 제목(아래). 탭하면 onPick(id).
export function ModuleCard({ id, title, onPick }) {
  const { motif } = gemFor(id)
  const angerTile = ANGER_TILE_BY_MODULE[id]
  const hasAngerArtwork = Number.isInteger(angerTile)
  const kind = hasAngerArtwork ? 'anger' : 'ink'
  const tile = hasAngerArtwork ? angerTile : (INK_TILE_BY_MOTIF[motif] ?? 0)
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      className="shrink-0 w-[126px] min-h-[44px] bg-white border border-line rounded-[18px] p-2.5 pb-4 flex flex-col items-center gap-2.5 text-center transition hover:border-[#DCD5C4] active:scale-[0.98]"
      style={{ scrollSnapAlign: 'start' }}
    >
      <EditorialArtwork
        kind={kind}
        tile={tile}
        testId={`module-art-${id}`}
        className="w-full aspect-[4/3] rounded-[13px]"
      />
      <span className="text-[13px] text-navy leading-tight" style={{ fontWeight: 500 }}>{title}</span>
    </button>
  )
}
