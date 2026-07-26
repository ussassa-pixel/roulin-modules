import { render, screen } from '@testing-library/react'
import { EditorialArtwork } from './EditorialArtwork'

describe('EditorialArtwork', () => {
  it('사진 아틀라스의 지정 타일을 렌더한다', () => {
    render(<EditorialArtwork kind="photo" tile={3} label="가라앉히기" />)

    const art = screen.getByRole('img', { name: '가라앉히기' })
    expect(art.style.backgroundImage).toContain('/care/app/editorial/care-still-life-atlas.png')
    expect(art.style.backgroundPosition).toBe('100% 0%')
  })

  it('손그림 아틀라스를 장식 이미지로 렌더한다', () => {
    render(<EditorialArtwork kind="ink" tile={6} />)

    const art = screen.getByTestId('editorial-artwork')
    expect(art).toHaveAttribute('aria-hidden', 'true')
    expect(art.style.backgroundImage).toContain('/care/app/editorial/care-ink-atlas.png')
  })

  it('분노 모듈 전용 2×2 아틀라스를 정확히 자른다', () => {
    render(<EditorialArtwork kind="anger" tile={3} />)

    const art = screen.getByTestId('editorial-artwork')
    expect(art.style.backgroundImage).toContain('/care/app/editorial/care-anger-atlas-v3.png')
    expect(art.style.backgroundSize).toBe('200% 200%')
    expect(art.style.backgroundPosition).toBe('100% 100%')
  })
})
