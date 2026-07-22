import { render, screen, fireEvent } from '@testing-library/react'
import { TextField, TextArea } from './TextField'

describe('TextField', () => {
  it('placeholder를 보여주고 입력을 전달한다', () => {
    const onChange = vi.fn()
    render(<TextField placeholder="한 가지를 적어주세요" onChange={onChange} />)
    const input = screen.getByPlaceholderText('한 가지를 적어주세요')
    fireEvent.change(input, { target: { value: '오늘' } })
    expect(onChange).toHaveBeenCalled()
  })
  it('표준 보더/라운드 클래스를 가진다', () => {
    render(<TextField placeholder="x" />)
    expect(screen.getByPlaceholderText('x').className).toContain('rounded-2xl')
  })
})

describe('TextArea', () => {
  it('rows 기본값과 resize-none', () => {
    render(<TextArea placeholder="적어주세요" />)
    const ta = screen.getByPlaceholderText('적어주세요')
    expect(ta.tagName).toBe('TEXTAREA')
    expect(ta.className).toContain('resize-none')
  })
})
