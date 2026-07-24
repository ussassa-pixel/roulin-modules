import { gemFor, MODULE_MOTIF } from './moduleGem'
import { SECTIONS, sectionOf } from './sections'

const ALL_IDS = SECTIONS.flatMap((s) => s.ids)

describe('moduleGem', () => {
  it('모든 런처 모듈에 motif가 있다', () => {
    for (const id of ALL_IDS) {
      expect(typeof MODULE_MOTIF[id]).toBe('string')
    }
  })
  it('tint는 그 모듈 섹션의 edge 색이다', () => {
    for (const id of ALL_IDS) {
      expect(gemFor(id).tint).toBe(sectionOf(id).color.edge)
    }
  })
  it('gemFor는 {motif,tint}를 준다', () => {
    const g = gemFor('mood')
    expect(g).toEqual({ motif: 'drop', tint: '#3b82f6' })
  })
  it('알 수 없는 id는 안전한 폴백', () => {
    expect(gemFor('__nope__')).toEqual({ motif: 'orb', tint: '#A8A294' })
  })
})
