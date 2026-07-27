import { ModuleCard } from './ModuleCard'
import { EditorialArtwork } from './EditorialArtwork'
import { PHOTO_TILE_BY_SECTION } from '../content/editorialVisuals'
import { useRowScroll } from '../lib/useRowScroll'

// 섹션 제목 + 가로 스크롤 카드 스트립(넷플릭스식). 제목만(설명 없음).
// 스크롤바를 숨기므로(.row-scroll) 마우스 조작은 useRowScroll이 대신 붙인다.
export function CategoryRow({ section, modules, onPick, onToggleFavorite, favoritedIds }) {
  const byId = new Map(modules.map((m) => [m.id, m]))
  const items = section.ids.map((id) => byId.get(id)).filter(Boolean)
  const { ref, edges, scrollByPage, handlers } = useRowScroll()
  if (!items.length) return null

  const arrow = (dir, label, disabled) => (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={() => scrollByPage(dir)}
      className="row-arrow"
      data-dir={dir === -1 ? 'prev' : 'next'}
    >
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path
          d={dir === -1 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )

  return (
    <section className="mb-9">
      <div className="mx-6 mb-3 flex items-center gap-3 rounded-[22px] border border-line bg-white p-2.5">
        <EditorialArtwork
          kind="photo"
          tile={PHOTO_TILE_BY_SECTION[section.key] ?? 0}
          label={section.title}
          className="h-[72px] w-[104px] shrink-0 rounded-[15px]"
        />
        <div className="min-w-0">
          <h3 className="text-heading text-navy" style={{ fontWeight: 600 }}>{section.title}</h3>
          <p className="mt-1 text-micro text-r-gray-soft">{items.length}개의 돌봄 · 옆으로 넘겨보세요</p>
        </div>
      </div>

      <div className="row-wrap">
        {arrow(-1, `${section.title} 이전 카드 보기`, edges.atStart)}
        <div
          ref={ref}
          {...handlers}
          className="row-scroll flex gap-3 overflow-x-auto px-6 pb-1"
        >
          {items.map((m) => (
            <ModuleCard
              key={m.id}
              id={m.id}
              title={m.title}
              onPick={onPick}
              onToggleFavorite={onToggleFavorite}
              favorited={favoritedIds ? favoritedIds.has(m.id) : false}
            />
          ))}
        </div>
        {arrow(1, `${section.title} 다음 카드 보기`, edges.atEnd)}
      </div>
    </section>
  )
}
