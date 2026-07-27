// ════════════════════════════════════════════════════════════════
//  checkin.js — 경로 C "지금 어때요?" (recommender 스펙 §3, 1단계 출시분)
//
//  대화·시간대 없이 사용자가 상태 칩을 직접 골라 추천을 받는 최소 진입.
//  상태→모듈 매핑을 사용자가 직접 트리거하므로 LLM 불필요 — 전부 순수 규칙.
//  세 경로(A 대화/B 시간대/C 직접 선택) 공통으로 recommend.js 엔진을 통과한다.
//
//  절대 규칙(스펙 §0):
//   · 위기 표현은 상태 칩에 넣지 않는다 — "많이 힘들다면" 안전 링크는
//     추천 엔진과 분리해 UI(CheckIn.jsx)에 상시 노출
//   · 1~2개만 제시, 거절([지금은 괜찮아요])은 항상 동등 노출
//  이 단독 데모엔 위기 신호가 없어 crisisLevel:'none' — 서비스 통합 시
//  safety_checker 판정을 signal에 실어 보내면 엔진 ①게이트가 차단한다.
// ════════════════════════════════════════════════════════════════

import { MODULES, BY_ID } from './registry.js'
import { recommend } from './recommend.js'

// ── 코너 직접 연결용 id (sections.js의 각 섹션과 동일) ──
// 이 모듈들은 registry 임상 스코어 대상이 아니라 엔진을 거치지 않고 여기서 고른다.
// (CHIPS가 이 값들을 참조하므로 반드시 CHIPS보다 먼저 선언한다 — TDZ 주의)
const FOCUS_IDS = ['focuslaunch', 'grow', 'parking', 'follow', 'catch', 'order', 'memory', 'still', 'together', 'ambient', 'wave']
const ANGER_IDS = ['smash', 'plates', 'cooldown', 'nameanger']
const SLEEP_IDS = ['starcount', 'winddown', 'bodyscan']

// ── 상태 칩 (6~8개, 문구 확정 = 미결 §7 — DRAFT) ──
// signal은 recommend.js의 StateSignal 계약을 따른다. reason은 경로 C의
// 상태 기반 연결문(대화가 없으니 verbatim 인용 대신 칩 기반 문구).
// 배치 순서: 가벼운 것 → 무거운 것 (사용자 피드백 2026-07-10 — 첫눈에 보이는 칩이
// 가벼워야 진입 문턱이 낮다. 힘든 표현만 먼저 보이면 "이건 힘든 사람용"이 된다)
export const CHIPS = [
  {
    key: 'bored', label: '심심해요',
    // 놀이 결('play' 테마: 뽁뽁이·모래/소리 정원·행운 캡슐)만 — 'sensory'는 그라운딩(불안용)도 걸려서 제외
    // need 'play'는 2026-07-27 신설. 이전엔 savor라 재미 코너 5종이 음미형 모듈에 계속 밀렸다.
    signal: { dominantNeed: 'play', secondaryNeeds: ['soothe'], themes: ['play', 'fidget', 'oddly-satisfying', 'luck'], crisisLevel: 'none' },
    reason: '심심하다고 하셔서, 재미있는 걸 골라봤어요.',
  },
  {
    key: 'stiff', label: '몸이 찌뿌둥해요',
    signal: { dominantNeed: 'soothe', secondaryNeeds: ['savor'], themes: ['body', 'relaxation', 'stretch'], crisisLevel: 'none' },
    reason: '몸이 찌뿌둥하다고 하셔서, 풀거나 깨울 걸 준비했어요.',
  },
  {
    key: 'reset', label: '그냥 리셋하고 싶어요',
    signal: { dominantNeed: 'soothe', themes: ['micro', 'reset', 'ritual'], crisisLevel: 'none' },
    reason: '잠깐 끊어가고 싶다고 하셔서, 가벼운 걸 골랐어요.',
  },
  {
    // 집중 코너 직접 연결 — 추천 엔진(registry 스코어) 대신 focus 섹션에서 고른다
    key: 'unfocused', label: '집중이 안 돼요', directIds: FOCUS_IDS,
    reason: '집중이 잘 안 된다고 하셔서, 시동 걸거나 붙잡아 줄 걸 골랐어요.',
  },
  {
    // 화 코너 직접 연결 — 안전하게 내보내고 가라앉히는 3종
    key: 'angry', label: '화가 나요', directIds: ANGER_IDS,
    reason: '화가 난다고 하셔서, 안전하게 풀고 가라앉힐 걸 골랐어요.',
  },
  {
    key: 'hollow', label: '좀 허전해요',
    // 'soundscape'는 집중 오디오(ambient·wave)까지 끌어와 허전함에 엉뚱한 답을 준다 — comfort 결로 한정.
    signal: { dominantNeed: 'savor', secondaryNeeds: ['soothe'], themes: ['comfort', 'passive-receive', 'selfkind'], crisisLevel: 'none' },
    reason: '마음이 좀 허전하다고 하셔서, 채워줄 만한 걸 골랐어요.',
  },
  {
    key: 'down', label: '처져요',
    // '처짐'은 몸을 깨우는 쪽(bodywake) — need 'energize'가 2026-07-27 신설되며 여기로 옮겼다.
    signal: { dominantNeed: 'energize', secondaryNeeds: ['savor'], themes: ['uplift', 'activation', 'body'], crisisLevel: 'none' },
    reason: '좀 처진다고 하셔서, 이런 걸 준비했어요.',
  },
  {
    key: 'stuffy', label: '답답해요',
    signal: { dominantNeed: 'savor', secondaryNeeds: ['soothe'], themes: ['mood-shift', 'soundscape', 'breath'], crisisLevel: 'none' },
    reason: '답답하다고 하셔서, 숨 트일 만한 걸 골랐어요.',
  },
  {
    key: 'tangled', label: '머리가 복잡해요',
    signal: { dominantNeed: 'organize', themes: ['offload', 'sort'], crisisLevel: 'none' },
    reason: '머리가 복잡하다고 하셔서, 정리할 자리를 준비했어요.',
  },
  {
    key: 'stuck', label: '뭘 할지 모르겠어요',
    signal: { dominantNeed: 'act', themes: ['activation', 'procrastination', 'plan'], crisisLevel: 'none' },
    reason: '막막하다고 하셔서, 아주 작은 시작을 준비했어요.',
  },
  {
    key: 'anxious', label: '불안해요',
    signal: { dominantNeed: 'soothe', acuteDistress: true, themes: ['breath', 'grounding', 'stabilize'], crisisLevel: 'none' },
    reason: '마음이 곤두서 있다고 하셔서, 가라앉힐 만한 걸 골랐어요.',
  },
  {
    // 수면 코너 직접 연결 — 밤에 스르르 가라앉히는 3종
    key: 'sleepless', label: '잠이 안 와요', directIds: SLEEP_IDS,
    reason: '잠이 잘 안 온다고 하셔서, 잠들 준비를 도와줄 걸 골랐어요.',
  },
  // 마지막 칩 [괜찮아요, 둘러볼래요]는 추천이 아니라 브라우즈 출구 — UI에서 처리
]

// ── ② 쿨다운 — 도구형 재추천 피로 방지 (기간 N=3일은 DRAFT, §7 미결) ──
// 연습형(호흡·bodyrelease 등)은 반복이 정상이라 쿨다운 없음.
export const COOLDOWN_DAYS = 3

export function computeCooldownExcludes(careLog, { now = new Date(), days = COOLDOWN_DAYS } = {}) {
  const cutoff = now.getTime() - days * 86400000
  const ids = new Set()
  for (const e of careLog) {
    if (e && e.at >= cutoff) {
      const meta = BY_ID[e.id]
      if (meta && meta.type === 'tool') ids.add(e.id)
    }
  }
  return [...ids]
}

/**
 * 칩 하나 → 엔진(①게이트 → ②필터 → ③스코어 → ④상위 1~2) → 후보.
 * @param {string} chipKey CHIPS의 key
 * @param {{ careLog?: Array, now?: Date }} [opts] careLog: 쿨다운 계산용 사용 기록
 * @returns {{blocked:boolean, action?:string, candidates?:Array, reason?:string}}
 */
export function recommendForChip(chipKey, opts = {}) {
  const chip = CHIPS.find((c) => c.key === chipKey)
  if (!chip) return { blocked: false, candidates: [] }
  // 코너 직결 칩(집중·화·수면 등) — 엔진 미경유. 해당 섹션에서 2개를 살짝 섞어 제시(매번 같지 않게).
  if (chip.directIds) {
    const excl = new Set(computeCooldownExcludes(opts.careLog || [], { now: opts.now }))
    const pool = chip.directIds.filter((id) => !excl.has(id))
    const src = pool.length >= 2 ? pool : chip.directIds
    const picks = [...src].sort(() => Math.random() - 0.5).slice(0, 2)
    return { blocked: false, candidates: picks.map((id) => ({ id })), reason: chip.reason }
  }
  const exclude = computeCooldownExcludes(opts.careLog || [], { now: opts.now })
  const res = recommend(chip.signal, { n: 2, exclude })
  return { ...res, reason: chip.reason }
}

// ── [괜찮아요, 둘러볼래요] — 카테고리 브라우즈 (고르고 싶은 사람의 출구) ──
export const CATEGORIES = [
  { key: 'soothe', label: '진정', desc: '가라앉히고, 고르기' },
  { key: 'organize', label: '정리', desc: '꺼내서, 나누기' },
  { key: 'act', label: '행동', desc: '작게, 움직이기' },
  { key: 'uplift', label: '기분 전환', desc: '살짝, 끌어올리기' },
  { key: 'morning', label: '아침', desc: '하루를, 열기' },
]

export function modulesForCategory(key) {
  const match = (m) => {
    if (m.safetyLevel === 'crisis-bridge') return false
    if (key === 'morning') return m.themes.includes('morning')
    // 'energize'(활성)는 2026-07-27 신설 — bodywake가 savor에서 빠져나갔으므로 함께 잡아야 한다
    if (key === 'uplift') return m.need.includes('savor') || m.need.includes('energize')
    return m.need.includes(key)
  }
  return MODULES.filter(match).map((m) => m.id)
}
