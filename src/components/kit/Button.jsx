import { cn } from '../../lib/cn'

// 공통 pill 버튼. primary=네이비(라이트)/밝은 대비(다크), secondary=보더, choice=선택 반전.
// 모든 버튼은 min-h-[44px]로 모바일 터치 타깃을 보장한다.
export function PrimaryButton({ children, dark = false, className = '', ...props }) {
  return (
    <button
      className={cn(
        'w-full min-h-[44px] py-4 rounded-full text-body transition active:scale-[0.98]',
        dark ? 'bg-white/90 text-navy hover:bg-white' : 'bg-navy text-white hover:bg-navy-hover',
        'disabled:bg-line disabled:text-r-gray-soft disabled:cursor-not-allowed disabled:active:scale-100',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, dark = false, className = '', ...props }) {
  return (
    <button
      className={cn(
        'w-full min-h-[44px] py-3.5 rounded-full text-body border transition active:scale-[0.98]',
        dark ? 'border-white/25 text-white/85 hover:border-white/50' : 'bg-white text-ink border-line hover:border-[#DCD5C4]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Choice({ children, selected = false, className = '', ...props }) {
  return (
    <button
      className={cn(
        'w-full min-h-[44px] py-4 rounded-full text-body border transition',
        selected ? 'bg-navy text-white border-navy' : 'bg-white text-ink border-line hover:border-[#DCD5C4]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
