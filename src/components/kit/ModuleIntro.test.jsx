import { render, screen, fireEvent } from '@testing-library/react'
import { ModuleIntro } from './ModuleIntro'

describe('ModuleIntro', () => {
  it('제목·설명·기본 CTA를 렌더한다', () => {
    render(<ModuleIntro title="걱정 나무" desc="함께 살펴볼게요" onStart={() => {}} />)
    expect(screen.getByText('걱정 나무')).toBeInTheDocument()
    expect(screen.getByText('함께 살펴볼게요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '시작하기' })).toBeInTheDocument()
  })
  it('CTA 클릭 시 onStart를 부른다', () => {
    const onStart = vi.fn()
    render(<ModuleIntro title="t" onStart={onStart} cta="시작할게요" />)
    fireEvent.click(screen.getByRole('button', { name: '시작할게요' }))
    expect(onStart).toHaveBeenCalledOnce()
  })
  it('art 노드를 슬롯에 렌더한다', () => {
    render(<ModuleIntro title="t" onStart={() => {}} art={<div data-testid="gem" />} />)
    expect(screen.getByTestId('gem')).toBeInTheDocument()
  })
  it('제목은 text-title 토큰을 쓴다', () => {
    render(<ModuleIntro title="제목" onStart={() => {}} />)
    expect(screen.getByText('제목').className).toContain('text-title')
  })
})
