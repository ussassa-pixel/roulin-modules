import { fireEvent, render, screen } from '@testing-library/react'
import { SECTIONS } from '../content/sections'
import { ModuleCard } from './ModuleCard'

describe('ModuleCard', () => {
  it('제목과 모듈 전용 그림을 렌더한다', () => {
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)

    expect(screen.getByText('지금 마음 온도')).toBeInTheDocument()
    expect(screen.getByTestId('module-art-mood')).toHaveAttribute('data-art-kind', 'modules-calm')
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

  it('모든 돌봄 모듈에 서로 다른 그림을 배정한다', () => {
    const moduleIds = SECTIONS.flatMap((section) => section.ids)

    render(
      <>
        {moduleIds.map((id) => (
          <ModuleCard key={id} id={id} title={id} onPick={() => {}} />
        ))}
      </>,
    )

    const artworkSignatures = moduleIds.map((id) => {
      const artwork = screen.getByTestId(`module-art-${id}`)
      return `${artwork.style.backgroundImage}|${artwork.style.backgroundPosition}`
    })

    expect(new Set(artworkSignatures)).toHaveLength(moduleIds.length)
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

  describe('즐겨찾기', () => {
    it('onToggleFavorite가 없으면 북마크 버튼도 없다(기존 화면 영향 없음)', () => {
      render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)
      expect(screen.getAllByRole('button')).toHaveLength(1)
    })

    it('담긴 상태가 라벨과 aria-pressed에 드러난다', () => {
      const { rerender } = render(
        <ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} onToggleFavorite={() => {}} favorited={false} />
      )
      expect(screen.getByRole('button', { name: '지금 마음 온도 즐겨찾기' })).toHaveAttribute('aria-pressed', 'false')

      rerender(
        <ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} onToggleFavorite={() => {}} favorited />
      )
      expect(screen.getByRole('button', { name: '지금 마음 온도 즐겨찾기 해제' })).toHaveAttribute('aria-pressed', 'true')
    })

    it('북마크를 눌러도 모듈이 열리지 않는다', () => {
      const onPick = vi.fn()
      const onToggleFavorite = vi.fn()
      render(
        <ModuleCard id="mood" title="지금 마음 온도" onPick={onPick} onToggleFavorite={onToggleFavorite} favorited={false} />
      )
      fireEvent.click(screen.getByRole('button', { name: /즐겨찾기/ }))

      expect(onToggleFavorite).toHaveBeenCalledWith('mood', true)
      expect(onPick).not.toHaveBeenCalled()
    })

    it('담긴 카드를 다시 누르면 해제 요청', () => {
      const onToggleFavorite = vi.fn()
      render(
        <ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} onToggleFavorite={onToggleFavorite} favorited />
      )
      fireEvent.click(screen.getByRole('button', { name: /즐겨찾기 해제/ }))
      expect(onToggleFavorite).toHaveBeenCalledWith('mood', false)
    })
  })
})
