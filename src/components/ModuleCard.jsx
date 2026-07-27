import { moduleArtworkFor } from '../content/editorialVisuals'
import { EditorialArtwork } from './EditorialArtwork'

function BookmarkIcon({ filled }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6 3h12v18l-6-4.5L6 21z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 가로 행의 세로 포스터 카드 — 젬(위) + 제목(아래). 탭하면 onPick(id).
// 즐겨찾기 버튼은 카드 버튼 **밖**에 둔다(버튼 중첩은 유효하지 않은 마크업이고,
// 안에 두면 즐겨찾기를 누를 때 모듈이 같이 열린다).
export function ModuleCard({ id, title, onPick, onToggleFavorite, favorited }) {
  const { kind, tile } = moduleArtworkFor(id)
  const showFav = typeof onToggleFavorite === 'function'

  return (
    <div className="relative shrink-0 w-[126px]" style={{ scrollSnapAlign: 'start' }}>
      <button
        type="button"
        onClick={() => onPick(id)}
        className="w-full min-h-[44px] bg-white border border-line rounded-[18px] p-2.5 pb-4 flex flex-col items-center gap-2.5 text-center transition hover:border-[#DCD5C4] active:scale-[0.98]"
      >
        <EditorialArtwork
          kind={kind}
          tile={tile}
          testId={`module-art-${id}`}
          className="w-full aspect-[4/3] rounded-[13px]"
        />
        <span className="text-[13px] text-navy leading-tight" style={{ fontWeight: 500 }}>{title}</span>
      </button>

      {showFav && (
        <button
          type="button"
          aria-pressed={!!favorited}
          aria-label={favorited ? `${title} 즐겨찾기 해제` : `${title} 즐겨찾기`}
          onClick={() => onToggleFavorite(id, !favorited)}
          className="fav-btn"
          data-on={favorited ? 'true' : 'false'}
        >
          <BookmarkIcon filled={!!favorited} />
        </button>
      )}
    </div>
  )
}
