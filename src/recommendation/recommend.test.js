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

  // still의 need 이력: 2026-07-27 focus 단독으로 좁혔다가 07-28에 soothe를 다시 넣었다.
  // 모듈의 자리를 다시 잡았기 때문 — 몸의 안절부절이 아니라 "머릿속이 복잡하고 이것저것
  // 너무 많이 하려는" 사람에게 멈춤을 권하는 자리다.
  //
  // ⚠️ 급성 안절부절엔 여전히 부적합하지만 그건 contra에 적힌 임상 메모이고 **코드 게이트가
  // 아니다**. 즉 acuteDistress 신호에서도 후보로 뜰 수 있다. 그걸 막아야 한다는 판단이
  // 내려지면 recommend.js의 isEligible에 가드를 넣고 이 테스트를 뒤집을 것.
  it('still은 머리가 복잡한 상황에서 추천 대상이다', () => {
    expect(BY_ID.still.need).toEqual(['focus', 'soothe'])
    expect(isEligible(BY_ID.still, sig({ themes: ['stillness'] }))).toBe(true)
  })

  it('still의 급성 안절부절 금기는 아직 코드로 막히지 않는다(문서상 메모)', () => {
    expect(BY_ID.still.contra.join(' ')).toContain('안절부절 극심')
    // 가드가 없다는 사실 자체를 고정 — 나중에 넣으면 이 테스트가 깨져 알려준다.
    expect(isEligible(BY_ID.still, sig({ acuteDistress: true }))).toBe(true)
  })
})

describe('registry 정합성', () => {
  it('noAutoSuggest는 boolean이거나 없어야 한다', () => {
    for (const m of MODULES) {
      if ('noAutoSuggest' in m) expect(typeof m.noAutoSuggest).toBe('boolean')
    }
  })
})
