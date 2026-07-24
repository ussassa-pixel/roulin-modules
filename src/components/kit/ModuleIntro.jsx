import { cn } from '../../lib/cn'
import { PrimaryButton } from './Button'

// 표준 모듈 인트로: 제목 + 앰버 디바이더 + (art) + 설명 + (hint) + CTA + (children=보조 액션).
// ModuleFrame 안에서 렌더되는 것을 전제(상단 소리/나가기 버튼은 ModuleFrame가 제공).
// 세이프에어리어 상/하 패딩으로 노치·홈 인디케이터를 피한다.
// dark일 때 배경은 호출자 책임(모듈마다 고유 그라데이션을 쓰므로 여기서 정하지 않는다).
export function ModuleIntro({ title, desc, hint, art, cta = '시작하기', onStart, dark = false, children }) {
  return (
    <div
      className={cn(
        'min-h-screen flex flex-col items-center justify-center px-6',
        'pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]',
        dark ? '' : 'bg-cream',
      )}
    >
      <div className="max-w-md w-full text-center animate-fade-up">
        <h1 className={cn('font-serif text-title', dark ? 'text-white' : 'text-navy')} style={{ fontWeight: 600 }}>
          {title}
        </h1>
        <div className="w-8 h-px bg-amber/60 mx-auto my-3" />
        {art && <div className="my-6 flex justify-center">{art}</div>}
        {desc && (
          <p className={cn('text-body font-light leading-relaxed whitespace-pre-line', hint ? 'mb-2' : 'mb-10', dark ? 'text-white/70' : 'text-r-gray')}>
            {desc}
          </p>
        )}
        {hint && (
          <p className={cn('text-caption mb-10 whitespace-pre-line', dark ? 'text-white/40' : 'text-r-gray-soft')}>
            {hint}
          </p>
        )}
        {/* onStart가 없으면 CTA를 그리지 않는다 — 시간 선택처럼 진입 액션이 여러 개인 모듈은
            children으로 직접 넣는다(예: DurationChips). */}
        {onStart && <PrimaryButton dark={dark} onClick={onStart}>{cta}</PrimaryButton>}
        {children}
      </div>
    </div>
  )
}
