import { cn } from '../../lib/cn'

// 기간/강도 선택 칩. 흰 pill / 선택 시 navy 반전. label 아래 sub(작은 설명) 선택.
export function DurationChips({ options, value, onChange, className = '' }) {
  return (
    <div className={cn('flex gap-2 justify-center flex-wrap', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-[44px] min-w-[44px] px-4 py-2.5 rounded-2xl border text-body transition',
            value === o.value ? 'bg-navy text-white border-navy' : 'bg-white text-ink border-line hover:border-[#DCD5C4]',
          )}
        >
          <span>{o.label}</span>
          {o.sub && <span className="block text-micro text-r-gray-soft mt-0.5">{o.sub}</span>}
        </button>
      ))}
    </div>
  )
}
