import { render, screen, fireEvent } from '@testing-library/react'
import { ModuleCard } from './ModuleCard'

describe('ModuleCard', () => {
  it('제목과 젬(svg)을 렌더한다', () => {
    const { container } = render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)
    expect(screen.getByText('지금 마음 온도')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeInTheDocument()
  })
  it('클릭하면 onPick(id) 호출', () => {
    const onPick = vi.fn()
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={onPick} />)
    fireEvent.click(screen.getByRole('button', { name: /지금 마음 온도/ }))
    expect(onPick).toHaveBeenCalledWith('mood')
  })
  it('44px 터치 타깃', () => {
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)
    expect(screen.getByRole('button').className).toContain('min-h-[44px]')
  })
})
