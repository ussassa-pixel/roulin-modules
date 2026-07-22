import { render, screen, fireEvent } from '@testing-library/react'
import { DurationChips } from './DurationChips'

const opts = [
  { value: 60, label: '1분' },
  { value: 180, label: '3분', sub: '권장' },
]

describe('DurationChips', () => {
  it('모든 옵션을 렌더한다', () => {
    render(<DurationChips options={opts} value={60} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: /1분/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /3분/ })).toBeInTheDocument()
  })
  it('클릭 시 해당 value로 onChange를 부른다', () => {
    const onChange = vi.fn()
    render(<DurationChips options={opts} value={60} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /3분/ }))
    expect(onChange).toHaveBeenCalledWith(180)
  })
  it('선택된 칩은 navy 반전, 칩은 44px 최소 타깃', () => {
    render(<DurationChips options={opts} value={60} onChange={() => {}} />)
    const selected = screen.getByRole('button', { name: /1분/ })
    expect(selected.className).toContain('bg-navy')
    expect(selected.className).toContain('min-h-[44px]')
    expect(selected.className).toContain('min-w-[44px]')
  })
})
