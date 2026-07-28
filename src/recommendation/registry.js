// ════════════════════════════════════════════════════════════════
//  registry.js — 60개 모듈 메타데이터 레지스트리 (추천 레이어 선결)
//
//  ⚠️ 임상 필드는 전부 **DRAFT**. safetyLevel / contra / targetStates /
//     durationSec 은 SW(임상) 확정이 필요하다. 아래 값은 각 모듈 구현을
//     전수 확인(2026-07-27)한 근거 기반 초안.
//
//  ── 태깅 2단 구조 ────────────────────────────────────────────
//   넓은 용도 = need    : 폐쇄 어휘(NEED_TAGS). 라우터/추천 엔진의 스코어 축.
//                        모듈당 1~2개. 3개 이상이면 그 모듈은 변별되지 않는다.
//   좁은 용도 = themes  : 폐쇄 어휘(THEME_TAGS). 같은 need 안에서 갈라내는 축.
//             + targetStates : 한국어 상황 문장. **컨시어지 LLM이 모듈을 고를 때
//                        실제로 읽는 유일한 변별 필드**(care_module_catalog.json으로
//                        내보내진다). 추상 라벨("불안") 금지, 상황 지향.
//
//  ── targetStates 쓰는 규칙 (2026-07-27 실측으로 정리) ──
//   이 필드는 매칭 키가 아니라 LLM이 대화와 대조하는 **예시(few-shot 앵커)**다. 그래서
//   표현이 안 겹쳐도 같은 결이면 걸린다(실측: "발표 직전" 앵커가 "검사 결과 듣기 전에
//   손이 떨린다"를 잡았다). 다만 일반화되는 건 **상태**이고 안 되는 건 **해법**이다.
//
//   ✅ 상태 — 사용자가 실제로 하는 말:  "앉아는 있는데 머리가 일에 안 붙는다"
//   ❌ 해법 — 답을 이미 알아야 하는 말:  "집중해서 하나씩 끝내는 미니게임을 하고 싶다"
//
//   **변별력보다 상황 적합성이 우선이다**(PM 결정 2026-07-28). 옆 모듈과 갈라내려고
//   억지스러운 문장을 만들지 말고, 그 상황에 놓인 사람이 할 법한 말을 쓴다. 비슷한
//   모듈 둘 중 무엇이 뽑히든 사용자에게 맞으면 된다 — 문장이 어색한 쪽이 더 손해다.
//
//   개수는 고정이 아니다(코드 검증 없음). 그 모듈이 놓이는 상황이 둘이면 둘만 쓴다.
//   트리거(발표·퇴근길)는 상태와 함께 쓸 때만 유효하다 — 트리거만 있으면 다른 계기로
//   같은 상태에 온 사용자를 놓친다.
//
//  용어
//   type        : 'tool'(입력→산출물, 재추천 쿨다운/priorOutput 대상)
//                 | 'practice'(타이머·반복 가이드, 산출물 없음, 재실행 정상)
//   domainTags  : DOMAIN_TAGS 참조
//   safetyLevel : 'general' | 'caution' | 'crisis-bridge'
//   contra      : 금기(초안). 'crisis_L2+' 는 위기 게이트에서 자동 차단,
//                 'SW확정필요' 접미는 임상 확정 대기 표시(사람이 읽는 용도).
//   durationSec : 코드의 실제 타이머/단계에서 산출한 대표값(가변 모듈은 중간값)
//   hasEndRating: EndRating 실제 렌더 여부. 2026-07-27 소스 전수 확인으로 교정
//                 (기존 27 true 중 8개가 거짓이었다).
//
//  ⚠️ 이 파일이 단일 소스다. 수정하면 반드시:
//     node scripts/export-catalog.mjs → roulin-be의 사본까지 갱신할 것.
// ════════════════════════════════════════════════════════════════

import { SECTIONS } from '../content/sections.js'

// ── 넓은 용도 어휘 (12종) ─────────────────────────────────────
//  기존 7종은 대화 니즈에서 파생됐고 모듈 라인업이 60개로 늘면서 부족해졌다.
//  근거: ① soothe 하나가 60개 중 절반을 흡수해 변별력이 0이었고,
//        ② 집중·수면·분노 코너는 checkin.js가 directIds로 엔진을 우회시켜
//           놓을 만큼 매칭이 불가능했으며,
//        ③ 발산형(smash/plates)을 soothe로 두면 급성 디스트레스 상태에
//           파괴 모듈이 추천되는 안전 결함이 된다.
//  (대화 니즈 'listen'(들어주기)는 모듈이 아니라 대화 몫 — 여기 없음)
export const NEED_TAGS = {
  soothe: '진정 — 각성을 내린다',
  organize: '정리 — 생각·감정을 갈래 낸다',
  act: '행동 — 착수한다',
  savor: '음미 — 실재한 좋은 것에 머문다',
  meaning: '의미 — 방향·가치를 본다',
  connect: '관계 — 사람과의 일을 다룬다',
  close: '마무리 — 하루를 닫는다',
  // ── 2026-07-27 신설 4종 + energize ──
  focus: '집중 — 주의를 모으고 유지한다 (착수는 act, 지속·주의회복은 여기)',
  sleep: '수면 이행 — 잠으로 넘어간다 (주간 진정과 라우팅이 갈려야 한다)',
  discharge: '발산 — 치민 것을 안전하게 내보낸다 (각성을 올리는 방향)',
  energize: '활성 — 처진 몸을 깨운다 (soothe의 반대 방향)',
  play: '놀이 — 조절 목표 없는 휴지 (효과를 주장하지 않는다)',
}

export const DOMAIN_TAGS = ['self', 'work', 'family', 'relationship', 'health', 'general']

export const SAFETY_LEVELS = ['general', 'caution', 'crisis-bridge']

// ── 좁은 용도 어휘 ────────────────────────────────────────────
//  자유 어휘였던 themes를 폐쇄 어휘로 전환(2026-07-27). 유사어 난립과
//  오타로 매칭이 조용히 실패하던 것을 막는다. 추가할 땐 여기 먼저 등록.
export const THEME_TAGS = [
  // 호흡·신체
  'breath', 'extended-exhale', 'self-paced', 'body', 'relaxation', 'pmr', 'tension',
  'self-touch', 'bilateral', 'stabilize', 'downregulation', 'stretch',
  // 감각·그라운딩
  'grounding', 'five-senses', 'sensory', 'tactile', 'present', 'visual-anchor',
  'guided-voice', 'no-endpoint', 'free-drawing', 'repetitive-motor',
  // 소리
  'audio', 'soundscape', 'binaural', 'masking', 'mood-shift',
  // 놀이·리추얼
  'play', 'fidget', 'oddly-satisfying', 'idle', 'minigame', 'imagination',
  'ritual', 'luck', 'gacha', 'comfort', 'passive-receive', 'once-a-day', 'deterministic',
  // 정리·오프로딩
  'checkin', 'affect-labeling', 'secondary-emotion', 'offload', 'sort', 'triage',
  'life-domains', 'worry', 'control-appraisal', 'intrusive', 'rumination',
  'containment', 'reversible', 'postpone', 'letting-go', 'defusion', 'act-therapy',
  // 결정·행동
  'decision', 'ambivalence', 'pros-cons', 'goal', 'obstacle', 'plan', 'if-then',
  'cue', 'mental-contrasting', 'tiny-step', 'overwhelm', 'procrastination',
  'activation', 'single-task',
  // 집중
  'focus', 'timebox', 'timer', 'pomodoro', 'attention', 'sustained-attention',
  'metacognition', 'cognitive-warmup', 'working-memory', 'stillness',
  'body-doubling', 'companionship', 'handoff',
  // 충동·분노
  'impulse', 'pause', 'anger', 'catharsis', 'high-arousal',
  // 상향·자기다정
  'uplift', 'savoring', 'gratitude', 'reflect', 'celebration', 'completion',
  'immediate', 'selfkind', 'self-compassion', 'self-authored', 'archive', 'active',
  // 시간대·마무리
  'morning', 'anticipation', 'night', 'sleep', 'passive', 'transition', 'closure',
  // 의미·관계
  'values', 'direction', 'perspective', 'need-clarity', 'conflict',
  // 구조 신호 (라우팅에 실제로 쓰이는 형태 축)
  'micro', 'reset', 'break', 'no-input', 'deep-link-out', 'mixed-pool', 'user-choice',
]

/**
 * @typedef {Object} ModuleMeta
 * @property {string} id           App.jsx activeModule 키와 동일
 * @property {string} displayName  런처 카드 title과 동일
 * @property {'tool'|'practice'} type
 * @property {string[]} need          NEED_TAGS 키 (넓은 용도, 1~2개)
 * @property {string[]} domainTags
 * @property {string[]} themes        THEME_TAGS (좁은 용도)
 * @property {string[]} targetStates  한국어 상황 문장 (좁은 용도) DRAFT
 * @property {'general'|'caution'|'crisis-bridge'} safetyLevel  DRAFT
 * @property {string[]} contra        DRAFT
 * @property {number} durationSec     대표값
 * @property {boolean} hasEndRating
 * @property {boolean} [noAutoSuggest] true면 자동 추천에서 제외(런처 브라우즈로만 진입).
 *   safetyLevel과 다르다 — 등급은 위기 신호에 반응하는 임상 게이트이고, 이건 안전 신호와
 *   무관하게 "먼저 권하지는 않는다"는 정책이다. 두 엔진이 같은 필드를 읽는다:
 *   recommend.js의 isEligible, BE care_suggestion._module_allowed.
 */

/** @type {ModuleMeta[]} */
export const MODULES = [
  // ══ 가라앉히기 (calm) ══════════════════════════════════════
  { id: 'mood', displayName: '지금 마음 온도', type: 'tool', need: ['organize'], domainTags: ['self'], themes: ['checkin', 'affect-labeling'],
    targetStates: ['기분이 안 좋은 건 알겠는데 뭐라고 불러야 할지 모르겠다', '누가 어떠냐고 물으면 대답이 안 나온다', '답답한데 화인지 불안인지 구분이 안 된다'],
    safetyLevel: 'general', contra: [], durationSec: 90, hasEndRating: false },
  { id: 'breathing', displayName: '호흡 원', type: 'practice', need: ['soothe'], domainTags: ['self', 'health'], themes: ['breath', 'extended-exhale', 'timer'],
    targetStates: ['심장이 빨리 뛰고 숨이 얕다', '발표·면접 직전이라 몸이 굳는다', '머리가 과열돼서 일단 몇 분만 멈추고 싶다'],
    safetyLevel: 'general', contra: ['과호흡 병력·호흡기 질환 시 날숨 연장 주의(SW확정필요)'], durationSec: 180, hasEndRating: true },
  { id: 'balloon', displayName: '풍선 호흡', type: 'practice', need: ['soothe'], domainTags: ['self', 'health'], themes: ['breath', 'tactile', 'self-paced'],
    targetStates: ['가만히 화면만 보고 있으면 딴생각이 든다', '가만히 있으면 오히려 더 불안해진다', '가슴이 답답하다'],
    safetyLevel: 'general', contra: [], durationSec: 90, hasEndRating: true },
  { id: 'finger', displayName: '손가락 호흡', type: 'practice', need: ['soothe'], domainTags: ['self', 'health'], themes: ['breath', 'visual-anchor', 'micro'],
    targetStates: ['안절부절 초조하다', '얼른 진정할 수 있으면 좋겠다'],
    safetyLevel: 'general', contra: [], durationSec: 40, hasEndRating: true },
  { id: 'present', displayName: '현재 순간', type: 'practice', need: ['soothe'], domainTags: ['self'], themes: ['grounding', 'present', 'sensory', 'guided-voice'],
    targetStates: ['아까 있었던 일이 계속 머릿속에서 재생된다', '아직 오지도 않은 일 걱정으로 지금이 안 보인다', '눈앞의 일에 집중이 안 되고 붕 떠 있다'],
    safetyLevel: 'general', contra: [], durationSec: 60, hasEndRating: true },
  { id: 'grounding', displayName: '5-4-3-2-1', type: 'tool', need: ['soothe'], domainTags: ['self', 'health'], themes: ['grounding', 'five-senses', 'sensory', 'attention'],
    targetStates: ['불안하면서 여기가 어딘지 실감이 안 난다', '내 몸이 내 것 같지 않고 붕 떠 있다', '숨이 잘 안 쉬어지고 두근거려서 너무 불안하다'],
    safetyLevel: 'general', contra: ['급성 공황 최고조 — 15회 타이핑이 실패 경험이 될 수 있음, 스킵 경로 없음(SW확정필요)'], durationSec: 165, hasEndRating: true },
  { id: 'compassion', displayName: '자기 다독임', type: 'practice', need: ['soothe'], domainTags: ['self'], themes: ['selfkind', 'self-compassion', 'self-touch'],
    targetStates: ['실수한 자신을 계속 몰아세우고 있다', '남한테는 괜찮다고 하면서 나한테만 모질다', '과거 속상했던 일들을 곱씹으면서 힘들어한다'],
    safetyLevel: 'general', contra: ['급성 비탄 직후 자기연민 역류(backdraft) 가능(SW확정필요)'], durationSec: 60, hasEndRating: false },
  { id: 'sound', displayName: '소리 정원', type: 'practice', need: ['soothe', 'play'], domainTags: ['self'], themes: ['sensory', 'audio', 'play', 'no-endpoint'],
    targetStates: ['아무것도 하기 싫다', '가만히 있기는 싫은데 뭘 하기도 싫다', '생각하고 싶지 않다'],
    safetyLevel: 'general', contra: [], durationSec: 120, hasEndRating: false },
  { id: 'sand', displayName: '모래 정원', type: 'practice', need: ['soothe', 'play'], domainTags: ['self'], themes: ['sensory', 'tactile', 'play', 'no-endpoint', 'free-drawing'],
    targetStates: ['멍때리고 싶다', '머리가 복잡한데 정리할 기운은 없다'],
    safetyLevel: 'general', contra: [], durationSec: 150, hasEndRating: false },
  { id: 'bubble', displayName: '뽁뽁이', type: 'practice', need: ['soothe', 'play'], domainTags: ['self'], themes: ['sensory', 'tactile', 'play', 'repetitive-motor'],
    targetStates: ['긴장돼서 다리를 떨거나 손톱을 뜯고 있다', '화가 남아 있는데 크게 터뜨릴 상황은 아니다', '속이 답답해서 뭐라도 하고 싶다'],
    safetyLevel: 'general', contra: [], durationSec: 120, hasEndRating: false },
  { id: 'leaf', displayName: '생각 흘려보내기', type: 'practice', need: ['soothe'], domainTags: ['self'], themes: ['defusion', 'letting-go', 'act-therapy', 'intrusive'],
    targetStates: ['같은 생각이 몇 시간째 머릿속을 맴돈다', '아까 한 말실수가 자꾸 되감기된다', '생각을 없애려 할수록 더 달라붙는다'],
    safetyLevel: 'general', contra: ['crisis_L2+'], durationSec: 120, hasEndRating: false },
  { id: 'drinking', displayName: '한 잔의 시간', type: 'practice', need: ['soothe', 'savor'], domainTags: ['self'], themes: ['present', 'sensory', 'savoring', 'ritual'],
    targetStates: ['점심시간에 5분이라도 제대로 쉬고 싶다', '뭔가 해야 할 것 같은 조바심을 잠깐 끊고 싶다'],
    safetyLevel: 'general', contra: ['실제 음료가 손에 있어야 성립 — 이동 중·회의 중 추천 부적합', '섭식장애 병력(SW확정필요)'], durationSec: 120, hasEndRating: true },
  { id: 'butterfly', displayName: '나비 포옹', type: 'practice', need: ['soothe'], domainTags: ['self', 'health'], themes: ['stabilize', 'body', 'bilateral', 'self-touch'],
    targetStates: ['울음이 터질 것 같은데 지금 울 수는 없다', '몸이 떨리고 진정이 안 된다'],
    safetyLevel: 'general', contra: ['양측성 자극(EMDR 파생) — 트라우마 기억 처리 맥락 단독 사용 시 각성 상승 가능, caution 상향 검토(SW확정필요)'], durationSec: 60, hasEndRating: true },
  { id: 'worry', displayName: '걱정 비우기', type: 'tool', need: ['organize', 'soothe'], domainTags: ['self', 'general'], themes: ['offload', 'worry', 'containment', 'night', 'sleep'],
    targetStates: ['누웠는데 내일 걱정이 계속 떠올라 잠이 안 온다', '머릿속이 할 일과 걱정으로 꽉 차서 아무것도 못 하겠다', '생각을 멈추고 싶은데 안 멈춰진다'],
    safetyLevel: 'general', contra: ['crisis_L2+'], durationSec: 180, hasEndRating: false },
  { id: 'goodthings', displayName: '오늘의 세 가지', type: 'tool', need: ['savor', 'close'], domainTags: ['self'], themes: ['gratitude', 'reflect', 'night', 'transition', 'uplift'],
    targetStates: ['오늘 하루 종일 안 좋았던 일만 기억난다', '매일이 똑같고 의미 없게 느껴진다'],
    safetyLevel: 'general', contra: ['급성 비탄·심도 우울 — 3개 필수 입력이라 스킵 경로가 없음(SW확정필요)'], durationSec: 150, hasEndRating: false },
  // safetyLevel을 crisis-bridge → general로 내렸다(2026-07-28). 이유: 위기 차단은 상위에서
  // 이미 별도로 한다 — 컨시어지는 safety_flag=crisis면 cards=[]로 안전 문구만 내보내고,
  // 모듈 앱 엔진은 crisisLevel L2+에서 safetyGate가 추천을 전면 차단한다. 그래서
  // crisis-bridge 등급이 실제로 막고 있던 건 **위기가 아닌 사람들**뿐이었고, 정작 위기 흐름은
  // 이 모듈을 부르는 배선이 없어 아무도 도달하지 못했다(런처에서 직접 고르는 것 외에).
  // STOP(Stop–Take a breath–Observe–Proceed)은 원래 일상 충동 조절용 범용 스킬이다.
  { id: 'stop', displayName: 'STOP', type: 'practice', need: ['soothe'], domainTags: ['self'], themes: ['impulse', 'pause'],
    targetStates: ['지금 문자를 보내면 후회할 걸 알면서 손이 간다', '욱해서 뭐라고 쏘아붙일 것 같다', '하지 말아야지 하면서 자꾸 손이 간다'],
    safetyLevel: 'general', contra: ['자해·타해 맥락에서는 이 모듈이 아니라 safety_connector로 — 상위 위기 게이트가 처리하지만 근거를 남긴다(SW확정필요)'], durationSec: 45, hasEndRating: false },

  // ══ 생각 정리 · 행동 (sort) ═════════════════════════════════
  { id: 'braindump', displayName: '머릿속 비우기', type: 'tool', need: ['organize'], domainTags: ['general', 'work', 'self', 'family'], themes: ['offload', 'sort', 'life-domains', 'checkin'],
    targetStates: ['할 일이랑 걱정이 뒤엉켜서 뭐부터 봐야 할지 모르겠다', '머리가 가득 차 있어서 아무것도 손에 안 잡힌다', '여러가지로 이슈가 너무 많아 어떻게 해야할지 모르겠다'],
    safetyLevel: 'general', contra: [], durationSec: 240, hasEndRating: true },
  { id: 'worrytree', displayName: '걱정 나무', type: 'tool', need: ['organize'], domainTags: ['self', 'general', 'work'], themes: ['worry', 'triage', 'control-appraisal', 'letting-go'],
    targetStates: ['걱정해봤자 소용없는 걸 알면서 계속 걱정한다', '며칠째 같은 걱정을 붙잡고 있다'],
    safetyLevel: 'general', contra: ['crisis_L2+'], durationSec: 150, hasEndRating: true },
  { id: 'balance', displayName: '결정 저울', type: 'tool', need: ['organize'], domainTags: ['self', 'work', 'relationship'], themes: ['decision', 'ambivalence', 'pros-cons'],
    targetStates: ['어떻게 해야할지 고민해도 결론이 안난다', '하고 싶기도 하고 겁나기도 해서 마음이 계속 왔다 갔다 한다', '내마음이 정확이 어느쪽인지 모르겠다'],
    safetyLevel: 'general', contra: ['crisis_L2+'], durationSec: 300, hasEndRating: true },
  { id: 'woop', displayName: 'WOOP', type: 'tool', need: ['act'], domainTags: ['self', 'work', 'health'], themes: ['goal', 'obstacle', 'plan', 'mental-contrasting', 'if-then'],
    targetStates: ['해야지 마음 먹었는데 매번 무너진다', '하고 싶은 건 분명한데 늘 똑같은 지점에서 막힌다', '결심할 땐 되는데 막상 그 순간이 오면 무너진다'],
    safetyLevel: 'general', contra: ['외부 요인(가난·괴롭힘·질병)이 실제 장벽일 때 "걸림돌은 내 안에서" 프레이밍이 자책으로 갈 수 있음(SW확정필요)'], durationSec: 210, hasEndRating: true },
  { id: 'intention', displayName: '실행 의도', type: 'tool', need: ['act'], domainTags: ['self', 'work', 'general'], themes: ['plan', 'procrastination', 'if-then', 'cue'],
    targetStates: ['뭘 할지는 정했는데 계속 밀린다', '"오늘 중에 해야지" 하다가 하루가 그냥 끝난다', '별일 아닌데 계속 못하고 있다'],
    safetyLevel: 'general', contra: [], durationSec: 90, hasEndRating: true },
  { id: 'smalleststep', displayName: '가장 작은 한 걸음', type: 'tool', need: ['act'], domainTags: ['self', 'work', 'health'], themes: ['activation', 'procrastination', 'tiny-step', 'overwhelm'],
    targetStates: ['일이 너무 커 보여서 손도 못 대고 있다', '뭐부터 해야 할지 몰라 며칠째 시작을 못 했다', '생각만 해도 지쳐서 계속 미룬다'],
    safetyLevel: 'general', contra: [], durationSec: 120, hasEndRating: true },

  // ══ 관계 · 가치 · 하루 (life) ═══════════════════════════════
  { id: 'relationlens', displayName: '관계 렌즈', type: 'tool', need: ['connect', 'organize'], domainTags: ['relationship', 'family', 'work'], themes: ['perspective', 'need-clarity', 'conflict', 'rumination'],
    targetStates: ['동료랑 있었던 일이 계속 마음에 걸려 며칠째 곱씹는다', '엄마한테 서운한데 내가 정확히 뭘 원하는 건지 모르겠다', '상대가 왜 그랬는지 이해가 안 되고 억울하기만 하다'],
    safetyLevel: 'general', contra: ['급성 갈등 직후 고조상태(SW 검토: caution)', '가해·학대·괴롭힘 관계 — 상대 관점 취하기가 자기비난으로 작동할 수 있음(SW확정필요)'], durationSec: 210, hasEndRating: true },
  { id: 'savoring', displayName: '좋은 순간 머무르기', type: 'tool', need: ['savor'], domainTags: ['self', 'general'], themes: ['savoring', 'uplift', 'sensory', 'present'],
    targetStates: ['좋은 일이 있어도 그냥 스쳐 지나가고 남는 게 없다', '오늘 잠깐 괜찮았던 순간이 있었는데 벌써 흐릿하다', '나쁜 일만 또렷하고 좋았던 건 기억이 안 난다'],
    safetyLevel: 'general', contra: ['급성 비탄 직후(SW 검토: caution)', '무쾌감 강도 높을 때 — 떠올릴 순간 입력이 필수라 실패 경험이 됨(SW확정필요)'], durationSec: 180, hasEndRating: true },
  { id: 'compass', displayName: '나의 나침반', type: 'tool', need: ['meaning'], domainTags: ['self', 'general', 'work'], themes: ['values', 'act-therapy', 'direction', 'activation'],
    targetStates: ['바쁘게만 살다 보니 내가 뭘 위해 이러고 있는지 모르겠다', '일은 굴러가는데 마음이 텅 빈 것 같다', '뭐가 중요한지 흐려져서 우선순위를 못 잡겠다'],
    safetyLevel: 'caution', contra: ['위기 L1+ 시 라우터 게이트 필수', '무쾌감·공허감 강도 높을 때 — 1·2단계에 건너뛰기가 없어 빈칸이 확증 경험이 됨(SW확정필요)'], durationSec: 150, hasEndRating: true },
  { id: 'dayclose', displayName: '하루 닫기', type: 'tool', need: ['close'], domainTags: ['self', 'work', 'general'], themes: ['transition', 'night', 'offload', 'closure', 'ritual'],
    targetStates: ['하루가 끝났는데 뭔가 안 끝난 것 같아 계속 붕 떠 있다', '누웠는데 오늘 못 한 일들이 계속 떠오른다', '퇴근했는데도 일 생각이 끊기지 않는다'],
    safetyLevel: 'general', contra: [], durationSec: 120, hasEndRating: true },
  { id: 'bodyrelease', displayName: '몸 풀어주기', type: 'practice', need: ['soothe'], domainTags: ['health', 'self', 'work'], themes: ['relaxation', 'body', 'pmr', 'tension', 'checkin'],
    targetStates: ['어깨랑 목이 종일 굳어 있는 게 느껴진다', '머리는 쉬려는데 몸이 계속 긴장돼 있다', '회의 끝나고 나면 턱이랑 어깨에 힘이 들어가 있다'],
    safetyLevel: 'general', contra: ['통증 부위 강제 금지(카피로 처리)', '급성 통증·부상 부위'], durationSec: 150, hasEndRating: true },
  { id: 'vault', displayName: '마음 금고', type: 'tool', need: ['organize', 'soothe'], domainTags: ['self', 'general', 'relationship'], themes: ['containment', 'intrusive', 'reversible', 'postpone'],
    targetStates: ['그 일을 잊을 수도 없고 계속 붙들고 있기도 힘들다', '지금은 이걸 다룰 여력이 없는데 자꾸 떠오른다', '당장 해결이 안 되는 일이라 일단 어디 맡겨두고 싶다'],
    safetyLevel: 'caution', contra: ['위기 L1+ 시 라우터 게이트 필수', '급성 해리 경향(SW확정필요)', '재진입 시 이전 보관물이 자동 노출됨(phase 초기값 check) — 재추천 타이밍 주의'], durationSec: 150, hasEndRating: true },

  // ══ 리추얼 · 기분 전환 (lift) ═══════════════════════════════
  { id: 'comfortdraw', displayName: '위로 뽑기', type: 'practice', need: ['soothe'], domainTags: ['self'], themes: ['ritual', 'comfort', 'selfkind', 'passive-receive', 'no-input'],
    targetStates: ['뭐라고 말해야 할지도 모르겠고 그냥 누가 한마디 해줬으면 좋겠다', '글로 쓸 기운도 없다', '이유는 딱히 없는데 좀 기대고 싶다'],
    safetyLevel: 'general', contra: [], durationSec: 55, hasEndRating: false },
  { id: 'fortune', displayName: '포춘 쿠키', type: 'practice', need: ['savor'], domainTags: ['self'], themes: ['ritual', 'morning', 'anticipation', 'once-a-day', 'deterministic'],
    targetStates: ['아침이 늘 밋밋하게 시작된다', '오늘 하루가 벌써 막막한데 뭔가 기대할 게 있으면 좋겠다', '하루하루가 구분 없이 흘러간다'],
    safetyLevel: 'general', contra: ['날짜 기반 결정적 선택 — 하루 재추천 금지(두 번째 진입은 같은 문장이라 고장으로 보인다)'], durationSec: 40, hasEndRating: false },
  { id: 'capsule', displayName: '행운 캡슐', type: 'practice', need: ['soothe'], domainTags: ['self'], themes: ['ritual', 'luck', 'gacha', 'play', 'comfort', 'passive-receive'],
    targetStates: ['딱히 할 말은 없는데 기분이 좀 나아지면 좋겠다', '위로는 받고 싶은데 진지한 건 부담스럽다', '가만히 읽기만 하는 건 심심하다'],
    safetyLevel: 'general', contra: [], durationSec: 70, hasEndRating: false },
  { id: 'music', displayName: '지금의 소리', type: 'tool', need: ['soothe'], domainTags: ['self'], themes: ['soundscape', 'mood-shift', 'audio', 'deep-link-out'],
    targetStates: ['말은 하기 싫고 그냥 뭐라도 틀어놓고 싶다', '신경이 곤두서 있어서 소리로 좀 덮고 싶다', '집이 너무 조용해서 혼자인 게 더 실감난다'],
    safetyLevel: 'general', contra: ['앱 밖 새 탭으로 이탈 — 위기 흐름 중 비권장'], durationSec: 90, hasEndRating: false },
  { id: 'bodywake', displayName: '몸 깨우기', type: 'practice', need: ['energize'], domainTags: ['health', 'self'], themes: ['body', 'activation', 'uplift', 'timer', 'stretch'],
    targetStates: ['오후에 몸이 축 처져서 아무것도 못 하겠다', '졸린데 잘 수는 없는 상황이다', '종일 앉아만 있어서 몸이 굳었다'],
    safetyLevel: 'general', contra: ['불편 동작 강제 금지(카피로 처리)', '급성 통증·어지럼 — 목·어깨 회전 동작(SW확정필요)'], durationSec: 130, hasEndRating: false },
  { id: 'morningsong', displayName: '오늘을 여는 소리', type: 'tool', need: ['savor'], domainTags: ['self'], themes: ['morning', 'anticipation', 'soundscape', 'deep-link-out', 'no-input'],
    targetStates: ['일어났는데 하루를 시작할 마음이 안 잡힌다', '일어나긴 했는데 시동이 안 걸린다', '아침부터 고르는 것조차 귀찮다'],
    safetyLevel: 'general', contra: ['앱 밖 새 탭으로 이탈'], durationSec: 55, hasEndRating: false },
  { id: 'kindness', displayName: '오늘의 다정 배달', type: 'tool', need: ['soothe'], domainTags: ['self'], themes: ['selfkind', 'self-compassion', 'active', 'self-authored', 'archive'],
    targetStates: ['스스로한테 너무 모질게 굴었던 것 같다', '남한테는 잘 해주면서 나한테만 못 해준다', '오늘 나한테 해주고 싶은 말이 있는데 어디 적을 데가 없다'],
    safetyLevel: 'general', contra: ['심한 자기비난 급성기 — 문장 산출 실패가 재확인 경험이 될 수 있음(SW확정필요)'], durationSec: 80, hasEndRating: false },
  { id: 'stamp', displayName: '작은 성공 도장', type: 'tool', need: ['savor'], domainTags: ['self', 'work'], themes: ['celebration', 'completion', 'immediate', 'self-authored', 'archive'],
    targetStates: ['방금 미루던 일 하나 끝냈는데 아무도 안 알아준다', '별거 아닌 것 같지만 스스로 인정해주고 싶다', '열심히 산 것 같은데 남는 게 없는 느낌이다'],
    safetyLevel: 'general', contra: ['"아무것도 해낸 게 없다" 상태 — 빈 입력이면 진행이 막혀 실패 경험(SW확정필요)'], durationSec: 55, hasEndRating: false },
  { id: 'reset', displayName: '1분 리셋', type: 'practice', need: ['soothe'], domainTags: ['self', 'work', 'health'], themes: ['micro', 'reset', 'break', 'mixed-pool', 'user-choice'],
    targetStates: ['일하다 막혔는데 자리를 오래 뜰 수는 없다', '뭘 해야 할지 고르는 것조차 귀찮다', '딱 1분만 끊고 다시 하고 싶다', '거창한 걸 할 여유는 없다'],
    safetyLevel: 'general', contra: [], durationSec: 85, hasEndRating: false },

  // ══ 집중이 안 될 때 (focus) ═════════════════════════════════
  { id: 'focuslaunch', displayName: '3·2·1 시작', type: 'tool', need: ['act', 'focus'], domainTags: ['work', 'self'], themes: ['activation', 'procrastination', 'ritual', 'focus', 'single-task'],
    targetStates: ['해야 할 건 아는데 손이 안 움직인다', '자꾸 폰만 보게 된다', '시작만 하면 될 것 같은데 시작이 안 된다'],
    safetyLevel: 'general', contra: [], durationSec: 90, hasEndRating: false },
  { id: 'grow', displayName: '자라는 것', type: 'practice', need: ['focus'], domainTags: ['work', 'self'], themes: ['focus', 'timebox', 'timer', 'pomodoro'],
    targetStates: ['시간을 정해두면 그동안은 집중할 수 있다', '조금만 버티면 될 것 같은데 자꾸 놓친다', '열심히 해도 한 게 없는 것 같다', '오래 앉아 있질 못한다'],
    safetyLevel: 'general', contra: [], durationSec: 300, hasEndRating: false },
  { id: 'parking', displayName: '딴생각 주차장', type: 'tool', need: ['organize', 'focus'], domainTags: ['work', 'self'], themes: ['offload', 'intrusive', 'focus', 'sort', 'triage', 'handoff'],
    targetStates: ['일하려는데 다른 할 일이 자꾸 떠오른다', '떠오른 걸 안 적으면 계속 신경 쓰인다', '할 일 같은데 진짜 급한 건지 모르겠다'],
    safetyLevel: 'general', contra: [], durationSec: 180, hasEndRating: false },
  { id: 'follow', displayName: '한 점 따라가기', type: 'practice', need: ['focus'], domainTags: ['self'], themes: ['attention', 'focus', 'sustained-attention', 'play'],
    targetStates: ['1분도 한곳에 못 있겠다', '가만히 있으면 생각이 더 몰려온다', '생각 말고 감각에 붙들리고 싶다'],
    safetyLevel: 'general', contra: [], durationSec: 70, hasEndRating: false },
  { id: 'catch', displayName: '딴짓 잡기', type: 'practice', need: ['focus'], domainTags: ['self', 'work'], themes: ['attention', 'focus', 'metacognition', 'breath'],
    targetStates: ['집중하다 딴생각 든 걸 한참 뒤에야 알아챈다', '멍 때리다 시간이 다 간다', '딴생각이 드는 게 자책이 된다'],
    safetyLevel: 'general', contra: [], durationSec: 180, hasEndRating: false },
  { id: 'order', displayName: '순서대로', type: 'tool', need: ['focus'], domainTags: ['self', 'work'], themes: ['attention', 'focus', 'cognitive-warmup', 'play'],
    targetStates: ['머리가 안 돌아가서 시동이 필요하다', '뭐부터 봐야 할지 눈이 안 잡힌다', '쉬운 것부터 손대야 시작이 된다'],
    safetyLevel: 'general', contra: ['수행 비교 민감·자기비판 고조 시 — 개인 최고기록이 표시됨(SW 검토: caution)'], durationSec: 90, hasEndRating: false },
  { id: 'memory', displayName: '집중력 카드', type: 'tool', need: ['focus'], domainTags: ['self'], themes: ['attention', 'focus', 'working-memory', 'play'],
    targetStates: ['방금 뭐 하려고 했는지 자꾸 까먹는다', '머리가 텅 빈 것 같다', '말은 하기 싫고 조용히 뭔가에 몰두하고 싶다'],
    safetyLevel: 'general', contra: ['수행 비교 민감 시 — 개인 최고기록이 표시됨(SW 검토: caution)'], durationSec: 120, hasEndRating: false },
  // need에서 soothe를 뺐다(2026-07-27): 불안·과각성 상태에 "손끝을 6px 이내로 유지"를
  // 요구하면 되감기가 반복돼 실패 경험이 된다(contra 참조). 집중 코너 전용으로 좁힌다.
  { id: 'still', displayName: '가만히', type: 'practice', need: ['focus'], domainTags: ['self', 'health'], themes: ['stillness', 'impulse', 'stabilize', 'grounding', 'tactile'],
    targetStates: ['가만히 못 있고 계속 뭘 만지작거린다', '자꾸 폰을 집으려는 손을 멈추고 싶다', '몸이 들썩여서 앉아 있질 못한다'],
    safetyLevel: 'general', contra: ['지속적 손끝 접촉 필요(손 통증·떨림 시 대안 안내)', '안절부절 극심 시 실패 반복 위험(SW확정필요)'], durationSec: 90, hasEndRating: false },
  { id: 'together', displayName: '같이 집중해요', type: 'practice', need: ['focus', 'connect'], domainTags: ['work', 'self'], themes: ['focus', 'timebox', 'body-doubling', 'companionship'],
    targetStates: ['혼자 있으면 집중이 안 된다', '카페처럼 누가 옆에 있어야 일이 된다', '혼자 일하는 게 외롭다', '끝나는 시간을 정하는 것도 부담스럽다'],
    safetyLevel: 'general', contra: ['고립·외로움이 주 호소면 모듈이 아니라 대화·관계 라우팅 우선(SW확정필요)'], durationSec: 600, hasEndRating: false },
  { id: 'ambient', displayName: '집중 소리', type: 'tool', need: ['focus', 'soothe'], domainTags: ['work', 'self'], themes: ['audio', 'sensory', 'focus', 'soundscape', 'masking', 'no-endpoint'],
    targetStates: ['너무 조용하면 오히려 집중이 안 된다', '주변 소음이 거슬려서 덮고 싶다', '소리가 딱 맞아야 집중이 되는데 매번 아쉽다'],
    safetyLevel: 'general', contra: ['청각과민·이명 시 볼륨 주의(SW확정필요)'], durationSec: 600, hasEndRating: false },
  { id: 'wave', displayName: '집중 파동', type: 'practice', need: ['focus', 'soothe'], domainTags: ['work', 'self'], themes: ['audio', 'focus', 'timebox', 'binaural', 'soundscape'],
    targetStates: ['앉아는 있는데 머리가 일에 안 붙는다', '시간을 정해두지 않으면 계속 겉돈다', '음악은 가사가 거슬려서 안 된다'],
    safetyLevel: 'general', contra: ['효과 주장 금지 — 카피·태그 모두 유도 효과를 단정하지 않는다', '뇌전증·편두통 이력 시 주기 자극 주의(SW확정필요)'], durationSec: 600, hasEndRating: false },

  // ══ 잠이 안 올 때 (sleep) ═══════════════════════════════════
  { id: 'starcount', displayName: '별 세기', type: 'practice', need: ['sleep'], domainTags: ['self'], themes: ['night', 'sleep', 'attention', 'tactile', 'play'],
    targetStates: ['누웠는데 잠이 안 와서 손이 심심하다', '머릿속을 단순한 반복으로 채우고 싶다', '누가 말 걸어오는 것도 지금은 부담스럽다'],
    safetyLevel: 'general', contra: [], durationSec: 180, hasEndRating: false },
  { id: 'winddown', displayName: '스르르', type: 'practice', need: ['sleep'], domainTags: ['self'], themes: ['night', 'sleep', 'audio', 'timer', 'passive'],
    targetStates: ['아무것도 하기 싫고 그냥 누워 있고 싶다', '휴대폰을 손에서 못 놓겠다', '조용한 소리를 틀어 두고 잠들고 싶다', '눈은 감았는데 정신이 안 가라앉는다'],
    safetyLevel: 'general', contra: ['헤드폰 고음량 장시간 노출(카피 가드 필요)'], durationSec: 600, hasEndRating: false },
  { id: 'bodyscan', displayName: '몸 훑기', type: 'practice', need: ['sleep', 'soothe'], domainTags: ['health', 'self'], themes: ['night', 'sleep', 'body', 'relaxation', 'guided-voice'],
    targetStates: ['머리는 자고 싶은데 몸이 안 풀린다', '어깨·턱에 힘이 들어간 채 누워 있다', '혼자 하면 자꾸 딴생각으로 새어 나간다', '누워서 눈 감고 할 수 있는 게 필요하다'],
    safetyLevel: 'general', contra: ['통증·불편 부위 강제 금지 — 현재 intro에 가드 카피 없음', '급성 해리·신체 트라우마 경향(SW확정필요)'], durationSec: 120, hasEndRating: false },

  // ══ 화가 날 때 (anger) ══════════════════════════════════════
  { id: 'smash', displayName: '터뜨리기', type: 'practice', need: ['discharge'], domainTags: ['self', 'general'], themes: ['anger', 'catharsis', 'high-arousal', 'tactile', 'sensory'],
    targetStates: ['화가 치밀어 몸으로 뭐라도 하고 싶다', '한 번으로는 안 풀릴 것 같다', '대상이 특정되지 않은 답답한 분노다', '말로 정리할 상태가 아니다'],
    safetyLevel: 'general', contra: ['crisis_L2+', '실제 대인 공격 충동·폭력 이력(SW확정필요)', '분노 반추 경향 시 반복 사용 제한(SW확정필요)', 'caution 상향 검토 — 카타르시스 가설 역효과(SW확정필요)'], durationSec: 120, hasEndRating: false },
  { id: 'plates', displayName: '접시 깨기', type: 'practice', need: ['discharge'], domainTags: ['self', 'general'], themes: ['anger', 'catharsis', 'high-arousal', 'ritual'],
    targetStates: ['속에서 뭔가 세게 터져야 풀릴 것 같다', '잘게 푸는 것보다 한 번에 쏟아내고 싶다', '소리라도 시원하게 나야 후련할 것 같다'],
    safetyLevel: 'general', contra: ['crisis_L2+', '실제 대인 공격 충동·폭력 이력(SW확정필요)', '가정폭력 노출·기물파손 트라우마(SW확정필요)', 'intro에 smash의 "누구를 해치는 게 아니라" 가드 카피가 없음 — 추가 권고', 'caution 상향 검토(SW확정필요)'], durationSec: 120, hasEndRating: false },
  { id: 'cooldown', displayName: '식히기', type: 'practice', need: ['soothe'], domainTags: ['self', 'health'], themes: ['breath', 'anger', 'downregulation', 'timer', 'extended-exhale'],
    targetStates: ['화가 올라와 몸이 달아오른다', '실컷 쏟아냈는데도 몸이 아직 뜨겁다', '말하기 전에 일단 진정해야 한다', '심장이 뛰고 얼굴이 뜨겁다'],
    safetyLevel: 'general', contra: ['과호흡 경향 시 호흡 조작 주의(SW확정필요)', '일시정지·건너뛰기가 없음 — 타이머 모듈 공통 원칙 위반, 코드 수정 권고'], durationSec: 60, hasEndRating: false },
  { id: 'nameanger', displayName: '화에 이름 붙이기', type: 'tool', need: ['organize'], domainTags: ['self', 'relationship'], themes: ['affect-labeling', 'anger', 'checkin', 'secondary-emotion', 'perspective'],
    targetStates: ['화가 가시지 않고 계속 곱씹힌다', '왜 이렇게 화가 나는지 나도 모르겠다', '화 밑에 서운함·억울함이 있는 것 같다', '터뜨려도 안 풀리고 정리가 필요하다'],
    safetyLevel: 'general', contra: ['crisis_L2+', '급성 갈등 직후 고조상태(SW 검토: caution)'], durationSec: 150, hasEndRating: false },

  // ══ 그냥 재밌는 것 (fun) ════════════════════════════════════
  { id: 'tinymission', displayName: '소소한 미션', type: 'practice', need: ['act', 'play'], domainTags: ['self', 'general'], themes: ['ritual', 'play', 'micro', 'activation'],
    targetStates: ['뭐라도 하나 하고 나면 나을 것 같다', '뭘 할지 정하는 것부터 귀찮다', '몸이 굳은 채 자리에 붙어 있다'],
    safetyLevel: 'general', contra: [], durationSec: 60, hasEndRating: false },
  { id: 'whimsy', displayName: '오늘의 엉뚱 질문', type: 'practice', need: ['play'], domainTags: ['self'], themes: ['play', 'imagination', 'micro'],
    targetStates: ['같은 생각만 맴돌아 화제를 바꾸고 싶다', '머리 안 쓰고 딴 세상에 잠깐 다녀오고 싶다', '쓸데없는 생각이나 하면서 시간을 보내고 싶다'],
    safetyLevel: 'general', contra: ['풀에 자기연속성 자극 문항(미래의 나·어릴 적 나)이 섞여 있어 급성 비탄 시 예상보다 무겁게 걸릴 수 있음(SW확정필요)'], durationSec: 90, hasEndRating: false },
  { id: 'squishtoy', displayName: '말랑 토이', type: 'practice', need: ['play', 'soothe'], domainTags: ['self'], themes: ['sensory', 'tactile', 'play', 'fidget', 'oddly-satisfying', 'no-endpoint'],
    targetStates: ['손이 심심해 뭔가 만지작거리고 싶다', '뭘 해도 부담스러워서 목표 없는 게 좋다', '대기·통화 중 손이 붕 뜬다'],
    safetyLevel: 'general', contra: [], durationSec: 120, hasEndRating: false },
  { id: 'clean', displayName: '말끔 클리닝', type: 'practice', need: ['play'], domainTags: ['self'], themes: ['play', 'tactile', 'oddly-satisfying', 'idle', 'no-endpoint'],
    targetStates: ['아무 생각 없이 손만 움직이는 심심풀이가 필요하다', '뭐라도 정리되는 걸 보면 마음이 좀 나아진다', '언제 끊어도 되는, 끝이 없는 걸 원한다'],
    safetyLevel: 'general', contra: ['피부 뜯기(excoriation)·발모벽 경향 — 짜기 행동 리허설 소지, caution 상향 검토(SW확정필요)', '혐오 민감(고름·체액 묘사)'], durationSec: 120, hasEndRating: false, noAutoSuggest: true },
  { id: 'earclean', displayName: '귀 청소', type: 'practice', need: ['play'], domainTags: ['self'], themes: ['play', 'oddly-satisfying', 'minigame', 'completion'],
    targetStates: ['요즘 제대로 마무리한 게 하나도 없다', '뭐 하나라도 끝냈다는 느낌이 필요하다', '답답한 게 뚫리는 느낌이 필요하다'],
    safetyLevel: 'general', contra: ['귀 후비기 습관·외이도염 병력 — caution 상향 검토(SW확정필요)', '혐오 민감'], durationSec: 150, hasEndRating: false, noAutoSuggest: true },
]

export const BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]))

// ── 정합성 검증 (개발 시) ─────────────────────────────────────
//  2026-07-27: 런처는 60개인데 registry가 41개에 멈춰 있어 19개 모듈이
//  추천 엔진·컨시어지에서 존재하지 않던 사고가 있었다. 아래 ⑤가 그 재발 방지선.
const _ids = MODULES.map((m) => m.id)

// ① id 유일성
if (new Set(_ids).size !== _ids.length) {
  throw new Error('registry: duplicate module id')
}
// ② need 폐쇄 어휘
for (const m of MODULES) {
  const bad = m.need.filter((n) => !(n in NEED_TAGS))
  if (bad.length) throw new Error(`registry: ${m.id} — unknown need ${bad.join(',')}`)
  if (m.need.length === 0) throw new Error(`registry: ${m.id} — need is empty`)
}
// ③ themes 폐쇄 어휘
for (const m of MODULES) {
  const bad = m.themes.filter((t) => !THEME_TAGS.includes(t))
  if (bad.length) throw new Error(`registry: ${m.id} — unknown theme ${bad.join(',')}`)
}
// ④ domainTags / safetyLevel
for (const m of MODULES) {
  const bad = m.domainTags.filter((d) => !DOMAIN_TAGS.includes(d))
  if (bad.length) throw new Error(`registry: ${m.id} — unknown domainTag ${bad.join(',')}`)
  if (!SAFETY_LEVELS.includes(m.safetyLevel)) throw new Error(`registry: ${m.id} — unknown safetyLevel`)
}
// ⑤ 런처(sections.js)와 1:1 — 어느 쪽이든 빠지면 즉시 실패
const _sectionIds = SECTIONS.flatMap((s) => s.ids)
const _missingInRegistry = _sectionIds.filter((id) => !_ids.includes(id))
const _missingInSections = _ids.filter((id) => !_sectionIds.includes(id))
if (_missingInRegistry.length) {
  throw new Error(`registry: 런처에만 있고 registry에 없음 — ${_missingInRegistry.join(', ')}`)
}
if (_missingInSections.length) {
  throw new Error(`registry: registry에만 있고 런처에 없음 — ${_missingInSections.join(', ')}`)
}
