import { Gem } from '../components/kit'
import { gemFor } from '../content/moduleGem'

// 가로 행의 세로 포스터 카드 — 젬(위) + 제목(아래). 탭하면 onPick(id).
export function ModuleCard({ id, title, onPick }) {
  const { motif, tint } = gemFor(id)
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      className="shrink-0 w-[118px] min-h-[44px] bg-white border border-line rounded-[14px] px-2.5 py-4 flex flex-col items-center gap-2.5 text-center transition hover:border-[#DCD5C4] active:scale-[0.98]"
      style={{ scrollSnapAlign: 'start' }}
    >
      <Gem motif={motif} tint={tint} size={52} />
      <span className="text-[13px] text-navy leading-tight" style={{ fontWeight: 500 }}>{title}</span>
    </button>
  )
}
