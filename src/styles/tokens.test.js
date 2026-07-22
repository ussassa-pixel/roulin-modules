import { TYPE, COLORS, TOUCH_MIN } from './tokens'

describe('design tokens', () => {
  it('타입 스케일은 6단계이고 값이 고정이다', () => {
    expect(TYPE).toEqual({ display: 34, title: 28, heading: 20, body: 15, caption: 13, micro: 12 })
  })
  it('navy-hover 토큰이 존재한다', () => {
    expect(COLORS.navyHover).toBe('#0c1a2b')
  })
  it('최소 터치 타깃은 44px', () => {
    expect(TOUCH_MIN).toBe(44)
  })
})
