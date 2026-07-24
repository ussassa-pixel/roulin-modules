import { render, screen, fireEvent } from '@testing-library/react'
import { ModuleIntro } from './ModuleIntro'

describe('ModuleIntro', () => {
  it('onStart가 없으면 CTA를 그리지 않고 children만 렌더한다(시간 선택형)', () => {
    render(
      <ModuleIntro title="현재 순간" desc="지금 여기로">
        <button>1분</button>
        <button>2분</button>
      </ModuleIntro>,
    )
    expect(screen.queryByRole('button', { name: '시작하기' })).toBeNull()
    expect(screen.getByRole('button', { name: '1분' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '2분' })).toBeInTheDocument()
  })

  it('hint와 보조 액션(children)을 렌더한다', () => {
    render(
      <ModuleIntro title="오늘의 다정 배달" desc="다정한 말 한마디" hint="남한테 하듯, 나한테도." onStart={() => {}}>
        <button>그동안 건넨 말들</button>
      </ModuleIntro>,
    )
    expect(screen.getByText('남한테 하듯, 나한테도.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '그동안 건넨 말들' })).toBeInTheDocument()
  })

  it('desc의 줄바꿈(\\n)이 whitespace-pre-line으로 유지된다', () => {
    render(<ModuleIntro title="t" desc={'첫 줄\n둘째 줄'} onStart={() => {}} />)
    expect(screen.getByText(/첫 줄/).className).toContain('whitespace-pre-line')
  })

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
