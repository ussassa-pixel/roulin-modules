import { ModuleCard } from './ModuleCard'
import { EditorialArtwork } from './EditorialArtwork'
import { PHOTO_TILE_BY_SECTION } from '../content/editorialVisuals'

// 섹션 제목 + 가로 스크롤 카드 스트립(넷플릭스식). 제목만(설명 없음).
export function CategoryRow({ section, modules, onPick }) {
  const byId = new Map(modules.map((m) => [m.id, m]))
  const items = section.ids.map((id) => byId.get(id)).filter(Boolean)
  if (!items.length) return null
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
      <div
        className="row-scroll flex gap-3 overflow-x-auto px-6 pb-1"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {items.map((m) => (
          <ModuleCard key={m.id} id={m.id} title={m.title} onPick={onPick} />
        ))}
      </div>
    </section>
  )
}
