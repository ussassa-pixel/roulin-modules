import { cn } from '../../lib/cn'

const base =
  'w-full rounded-2xl border border-line bg-white px-5 py-4 text-ink text-body outline-none focus:border-[#DCD5C4] placeholder-r-gray-soft transition'

export function TextField({ className = '', ...props }) {
  return <input className={cn(base, className)} {...props} />
}

export function TextArea({ rows = 3, className = '', ...props }) {
  return <textarea rows={rows} className={cn(base, 'resize-none leading-relaxed', className)} {...props} />
}
