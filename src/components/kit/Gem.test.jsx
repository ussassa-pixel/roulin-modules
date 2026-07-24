import { render } from '@testing-library/react'
import { Gem, MOTIF_NAMES } from './Gem'

describe('Gem', () => {
  it('기본은 orb 모티프이고 후광/채움 그라데이션을 갖는다', () => {
    const { container } = render(<Gem />)
    const html = container.innerHTML
    expect(html).toContain('gem-orb-E0A33E-halo')
    expect(html).toContain('gem-orb-E0A33E-fill')
    expect(container.querySelector('circle[r="30"]')).toBeInTheDocument()
  })

  it('tint가 다르면 그라데이션 id가 충돌하지 않는다', () => {
    const { container } = render(
      <div>
        <Gem motif="leaf" tint="#E0A33E" />
        <Gem motif="leaf" tint="#7FB0E0" />
      </div>,
    )
    const html = container.innerHTML
    expect(html).toContain('gem-leaf-E0A33E-fill')
    expect(html).toContain('gem-leaf-7FB0E0-fill')
  })

  it('모든 모티프가 에러 없이 렌더된다', () => {
    for (const m of MOTIF_NAMES) {
      const { container } = render(<Gem motif={m} />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    }
  })

  it('하드 회색 클립아트 선을 쓰지 않는다', () => {
    const { container } = render(<Gem motif="heart" />)
    expect(container.innerHTML).not.toContain('#c9c2b2')
  })
})
