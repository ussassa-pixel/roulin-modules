import { render, screen } from '@testing-library/react'
import { ResultCard } from './ResultCard'

describe('ResultCard', () => {
  it('제목과 라인을 렌더하고 children을 담는다', () => {
    render(
      <ResultCard title="지금 손이 닿는 가지" line="오늘 한 걸음이면 돼요.">
        <span data-testid="extra">추가</span>
      </ResultCard>,
    )
    expect(screen.getByText('지금 손이 닿는 가지')).toBeInTheDocument()
    expect(screen.getByText('오늘 한 걸음이면 돼요.')).toBeInTheDocument()
    expect(screen.getByTestId('extra')).toBeInTheDocument()
  })
  it('제목은 heading 토큰을 쓴다', () => {
    render(<ResultCard title="제목" />)
    expect(screen.getByText('제목').className).toContain('text-heading')
  })
})
