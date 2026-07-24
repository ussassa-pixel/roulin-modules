import { ModuleCard } from './ModuleCard'

// 섹션 제목 + 가로 스크롤 카드 스트립(넷플릭스식). 제목만(설명 없음).
export function CategoryRow({ section, modules, onPick }) {
  const byId = new Map(modules.map((m) => [m.id, m]))
  const items = section.ids.map((id) => byId.get(id)).filter(Boolean)
  if (!items.length) return null
  return (
    <section className="mb-7">
      <h3 className="text-navy text-[17px] px-6 mb-3" style={{ fontWeight: 600 }}>{section.title}</h3>
      <div
        className="row-scroll flex gap-3 overflow-x-auto px-6 pb-1"
        style={{ scrollSnapType: 'x proximity' }}
      >
        {items.map((m) => (
          <ModuleCard key={m.id} id={m.id} title={m.title} onPick={onPick} />
        ))}
      </div>
    </section>
  )
}
