import { render, screen } from '@testing-library/react'
import StepScene from './StepScene'

describe('StepScene', () => {
  it('질문과 라벨을 렌더한다', () => {
    render(<StepScene total={3} index={0} icon="person" label="1단계" question="어떤 걱정이 있나요?" />)
    expect(screen.getByText('어떤 걱정이 있나요?')).toBeInTheDocument()
    expect(screen.getByText('1단계')).toBeInTheDocument()
  })
  it('total 개수만큼 진행 점을 그린다', () => {
    const { container } = render(<StepScene total={4} index={1} icon="person" question="q" />)
    // 진행 점은 상단 flex 컨테이너의 span들
    const dots = container.querySelectorAll('span.rounded-full')
    expect(dots.length).toBe(4)
  })
})
