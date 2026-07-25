import { fireEvent, render, screen } from '@testing-library/react'
import { ModuleCard } from './ModuleCard'

describe('ModuleCard', () => {
  it('제목과 손그림 모티프를 렌더한다', () => {
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)

    expect(screen.getByText('지금 마음 온도')).toBeInTheDocument()
    expect(screen.getByTestId('module-art-mood')).toHaveAttribute('data-art-kind', 'ink')
  })

  it('분노 돌봄 모듈은 의미에 맞는 전용 그림을 사용한다', () => {
    const { rerender } = render(<ModuleCard id="smash" title="터뜨리기" onPick={() => {}} />)
    const smashArt = screen.getByTestId('module-art-smash')

    expect(smashArt).toHaveAttribute('data-art-kind', 'anger')
    expect(smashArt.style.backgroundPosition).toBe('0% 0%')

    rerender(<ModuleCard id="plates" title="접시 깨기" onPick={() => {}} />)
    const platesArt = screen.getByTestId('module-art-plates')

    expect(platesArt).toHaveAttribute('data-art-kind', 'anger')
    expect(platesArt.style.backgroundPosition).toBe('100% 0%')
  })

  it('클릭하면 onPick(id)를 호출한다', () => {
    const onPick = vi.fn()
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={onPick} />)

    fireEvent.click(screen.getByRole('button', { name: /지금 마음 온도/ }))

    expect(onPick).toHaveBeenCalledWith('mood')
  })

  it('44px 이상의 터치 영역을 유지한다', () => {
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)

    expect(screen.getByRole('button').className).toContain('min-h-[44px]')
  })
})
