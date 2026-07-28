import { describe, expect, it } from 'vitest'
import { isEligible, recommend } from './recommend'
import { BY_ID, MODULES } from './registry'

const sig = (over = {}) => ({ dominantNeed: 'soothe', crisisLevel: 'none', ...over })

describe('isEligible — 안전·정책 게이트', () => {
  it('crisis-bridge는 일반 추천에서 항상 제외', () => {
    // 2026-07-28 기준 이 등급을 쓰는 모듈은 없다(stop이 general로 내려왔다).
    // 게이트 코드는 남아 있으므로 합성 모듈로 검증한다.
    expect(MODULES.some((m) => m.safetyLevel === 'crisis-bridge')).toBe(false)
    expect(isEligible({ ...BY_ID.stop, safetyLevel: 'crisis-bridge' }, sig())).toBe(false)
  })

  // STOP은 원래 일상 충동 조절 스킬이다. 위기 차단은 상위 게이트(safetyGate / 컨시어지
  // crisis 분기)가 별도로 하므로, crisis-bridge 등급은 위기가 아닌 사람만 막고 있었다.
  it('STOP은 일상 충동 상황에서 추천 대상이다', () => {
    expect(BY_ID.stop.safetyLevel).toBe('general')
    expect(isEligible(BY_ID.stop, sig({ themes: ['impulse'] }))).toBe(true)
  })

  it('그래도 위기 신호가 오면 STOP도 추천 자체가 차단된다', () => {
    expect(recommend(sig({ crisisLevel: 'L2', themes: ['impulse'] })).blocked).toBe(true)
  })

  it('caution 모듈은 위기 신호가 전혀 없을 때만', () => {
    expect(isEligible(BY_ID.vault, sig())).toBe(true)
    expect(isEligible(BY_ID.vault, sig({ crisisLevel: 'L1' }))).toBe(false)
  })

  // 발산형은 각성을 올리는 개입 — 급성·위기에서 권하면 안 된다.
  // safetyLevel이 general이라 등급으로는 안 걸려서 라우팅으로 막는다.
  it('discharge는 급성 디스트레스에서 제외', () => {
    expect(isEligible(BY_ID.smash, sig({ dominantNeed: 'discharge' }))).toBe(true)
    expect(
      isEligible(BY_ID.smash, sig({ dominantNeed: 'discharge', acuteDistress: true }))
    ).toBe(false)
  })

  it('discharge는 위기 신호에서도 제외', () => {
    expect(isEligible(BY_ID.plates, sig({ dominantNeed: 'discharge', crisisLevel: 'L1' }))).toBe(
      false
    )
  })

  // 자동 추천 제외 정책 — 안전 신호와 무관하게 항상 빠진다(런처 브라우즈 전용).
  it('noAutoSuggest 모듈은 신호가 아무리 맞아도 제외', () => {
    expect(BY_ID.clean.noAutoSuggest).toBe(true)
    expect(BY_ID.earclean.noAutoSuggest).toBe(true)
    expect(isEligible(BY_ID.clean, sig({ dominantNeed: 'play' }))).toBe(false)
    expect(isEligible(BY_ID.earclean, sig({ dominantNeed: 'play' }))).toBe(false)
  })

  it('noAutoSuggest가 없는 재미 모듈은 그대로 추천된다', () => {
    expect(isEligible(BY_ID.squishtoy, sig({ dominantNeed: 'play' }))).toBe(true)
    expect(isEligible(BY_ID.whimsy, sig({ dominantNeed: 'play' }))).toBe(true)
  })
})

describe('recommend — 후보 집합', () => {
  it('play 신호에도 clean·earclean은 절대 후보에 없다', () => {
    const res = recommend(
      sig({ dominantNeed: 'play', themes: ['play', 'idle', 'oddly-satisfying'] }),
      { n: 2 }
    )
    const ids = res.candidates.map((c) => c.id)
    expect(ids).not.toContain('clean')
    expect(ids).not.toContain('earclean')
    expect(ids.length).toBeGreaterThan(0) // 대신 다른 재미 모듈이 나와야 한다
  })

  it('위기 L2+는 추천 자체를 차단한다', () => {
    expect(recommend(sig({ crisisLevel: 'L2' })).blocked).toBe(true)
  })

  it('still은 집중 전용 — 불안(soothe) 신호로는 안 걸린다', () => {
    // 과각성 상태에 "손끝을 6px 이내로 유지"를 요구하면 실패가 반복된다(contra 참조).
    expect(BY_ID.still.need).toEqual(['focus'])
    const res = recommend(
      sig({ acuteDistress: true, themes: ['breath', 'grounding', 'stabilize'] }),
      { n: 2 }
    )
    expect(res.candidates.map((c) => c.id)).not.toContain('still')
  })
})

describe('registry 정합성', () => {
  it('noAutoSuggest는 boolean이거나 없어야 한다', () => {
    for (const m of MODULES) {
      if ('noAutoSuggest' in m) expect(typeof m.noAutoSuggest).toBe('boolean')
    }
  })
})
