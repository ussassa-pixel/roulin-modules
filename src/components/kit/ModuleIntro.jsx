import { cn } from '../../lib/cn'
import { PrimaryButton } from './Button'

// 표준 모듈 인트로: 제목 + 앰버 디바이더 + (art) + 설명 + CTA.
// ModuleFrame 안에서 렌더되는 것을 전제(상단 소리/나가기 버튼은 ModuleFrame가 제공).
// 세이프에어리어 상/하 패딩으로 노치·홈 인디케이터를 피한다.
export function ModuleIntro({ title, desc, art, cta = '시작하기', onStart, dark = false }) {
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
          <p className={cn('text-body font-light leading-relaxed mb-10', dark ? 'text-white/70' : 'text-r-gray')}>
            {desc}
          </p>
        )}
        <PrimaryButton dark={dark} onClick={onStart}>{cta}</PrimaryButton>
      </div>
    </div>
  )
}
