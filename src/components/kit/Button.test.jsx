import { render, screen, fireEvent } from '@testing-library/react'
import { PrimaryButton, SecondaryButton, Choice } from './Button'

describe('PrimaryButton', () => {
  it('라벨을 렌더하고 클릭을 전달한다', () => {
    const onClick = vi.fn()
    render(<PrimaryButton onClick={onClick}>시작하기</PrimaryButton>)
    const btn = screen.getByRole('button', { name: '시작하기' })
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledOnce()
  })
  it('44px 최소 터치 타깃과 navy 배경 클래스를 가진다', () => {
    render(<PrimaryButton>시작</PrimaryButton>)
    const c = screen.getByRole('button').className
    expect(c).toContain('min-h-[44px]')
    expect(c).toContain('bg-navy')
    expect(c).toContain('hover:bg-navy-hover')
  })
  it('dark일 때 밝은 대비 배경으로 바뀐다', () => {
    render(<PrimaryButton dark>시작</PrimaryButton>)
    expect(screen.getByRole('button').className).toContain('bg-white/90')
  })
  it('disabled를 전달한다', () => {
    render(<PrimaryButton disabled>시작</PrimaryButton>)
    expect(screen.getByRole('button')).toBeDisabled()
  })
})

describe('Choice', () => {
  it('selected면 navy 반전 스타일', () => {
    render(<Choice selected>비슷해요</Choice>)
    expect(screen.getByRole('button').className).toContain('bg-navy')
  })
})

describe('SecondaryButton', () => {
  it('보더 스타일과 44px 타깃', () => {
    render(<SecondaryButton>아니요</SecondaryButton>)
    const c = screen.getByRole('button').className
    expect(c).toContain('border')
    expect(c).toContain('min-h-[44px]')
  })
})
