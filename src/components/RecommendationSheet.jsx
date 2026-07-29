import { useMemo } from 'react'
import { getRecommendations } from '../modules/registry'

function HomeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 11l9-8 9 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10v10h14V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function HeartIcon({ filled }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20s-7-4.35-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5c0 5.15-7 9.5-7 9.5z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BookmarkIcon({ filled }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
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

export default function RecommendationSheet({
  completedModuleId,
  allModules,
  onPick,
  onShowAll,
  onToggleFavorite,
  onToggleLike,
  liked,
  favorited,
}) {
  const recs = useMemo(
    () => getRecommendations(completedModuleId, allModules),
    [completedModuleId, allModules]
  )
  const completed = useMemo(
    () => allModules.find((m) => m.id === completedModuleId),
    [allModules, completedModuleId]
  )

  // 방금 마친 모듈에 대한 반응. 모듈 코드는 건드리지 않고 종료 지점 한 곳에서만
  // 물어본다 — 60개 중 41개는 EndRating조차 없어서 모듈마다 넣을 자리가 없다.
  const reaction = completed && onToggleLike && (
    <div className="mt-6 rounded-[18px] border border-line bg-white px-5 py-4">
      <p className="text-[13.5px] text-r-gray mb-3">
        <span className="text-navy" style={{ fontWeight: 600 }}>{completed.title}</span>
        , 어떠셨어요?
      </p>
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={!!liked}
          onClick={() => onToggleLike(completedModuleId, !liked)}
          className="reaction-btn"
          data-on={liked ? 'true' : 'false'}
        >
          <HeartIcon filled={!!liked} />
          {/* 라벨은 그대로 두고 채운 하트·앰버로 상태를 보인다(aria-pressed가 낭독을 맡는다).
              담아두기와 달리 '좋았어요'는 과거형 완결이라 바꿀 말이 마땅치 않다. */}
          좋았어요
        </button>
        <button
          type="button"
          aria-pressed={!!favorited}
          onClick={() => onToggleFavorite(completedModuleId, !favorited)}
          className="reaction-btn"
          data-on={favorited ? 'true' : 'false'}
        >
          <BookmarkIcon filled={!!favorited} />
          {favorited ? '담아뒀어요' : '담아두기'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream flex flex-col animate-fade-in">
      <div className="max-w-md mx-auto w-full px-6 pt-16 pb-8 text-center">
        <p className="font-serif text-[26px] text-navy leading-snug mb-3" style={{ fontWeight: 600 }}>
          이어서<br />해볼까요?
        </p>
        <div className="w-8 h-px bg-amber/60 mx-auto mb-4" />
        <p className="text-r-gray leading-relaxed" style={{ fontSize: '14px' }}>
          지금 마음에 가까운 것을 하나 더 골라보세요.
        </p>
        {reaction}
      </div>

      <div className="max-w-md mx-auto w-full px-6 flex-1">
        <div className="space-y-3">
          {recs.map((m, i) => (
            <button
              key={m.id}
              onClick={() => onPick(m.id)}
              className="roulin-card w-full text-left px-6 py-5 block"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="tag-pill">{m.tag}</span>
              </div>
              <div className="text-navy mb-1.5" style={{ fontWeight: 600, fontSize: '18px' }}>{m.title}</div>
              <div className="text-r-gray leading-relaxed" style={{ fontSize: '13.5px' }}>{m.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-md mx-auto w-full px-6 py-10 text-center">
        <button
          onClick={onShowAll}
          className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white text-navy border border-line text-[14px] hover:bg-white/60 transition"
          style={{ fontWeight: 500 }}
        >
          <HomeIcon /> 처음으로 · 전체 목록
        </button>
      </div>
    </div>
  )
}
