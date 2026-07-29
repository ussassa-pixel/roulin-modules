# 마음 돌봄 모듈 태깅 전수 정비 (2026-07-27)

60개 모듈을 하나씩 소스로 확인해 **넓은 용도(need) / 좁은 용도(themes·targetStates)** 2단
태깅을 다시 붙였다. 이 문서는 ① 무엇이 바뀌었는지, ② **왜 보류했는지**를 남긴다.
보류 항목은 전부 판단 주체가 따로 있다(임상 SW / 사용 데이터 / PM).

## 0. 착수 계기 — 19개 모듈이 추천에서 사라져 있었다

| 소스 | 모듈 수 (착수 시점) |
|---|---|
| `src/content/sections.js` (런처 실제 노출) | 60 |
| `src/content/modulePaths.js` (라우팅 slug) | 60 |
| `src/recommendation/registry.js` (태그·임상 필드) | **41** |
| `roulin-be/apps/roulin_agent/care_module_catalog.json` | **41** |

집중 코너 7종(`catch order memory still together ambient wave`), 수면 3종
(`starcount winddown bodyscan`), 분노 4종(`smash plates cooldown nameanger`),
재미 5종(`tinymission whimsy squishtoy clean earclean`)이 registry에 없었다.
런처에서 손으로는 찾아지지만 **추천 엔진·컨시어지에는 존재하지 않는 모듈**이었다.

재발 방지로 `registry.js` 하단에 로드 시 검증 5종을 넣었다. ⑤번이 이 사고를 막는다:
sections.js와 registry가 1:1이 아니면 즉시 throw.

## 1. need 어휘 7종 → 12종

기존 7종은 **대화 니즈**에서 파생돼 모듈 라인업을 담지 못했다. 확장 근거:

1. `checkin.js`가 집중·분노·수면 코너를 `directIds`로 **추천 엔진 자체를 우회**시켜
   놓았다 — 7종 어휘로 스코어링이 불가능해서 규칙 매칭을 포기한 구조였다.
2. `soothe` 하나가 60개 중 절반을 흡수해 변별력이 0이었다.
3. **안전 문제.** 발산형(`smash`·`plates`)은 각성을 *올리는* 개입인데 7종 중
   방향이 맞는 태그가 없다. `soothe`로 두면 급성 디스트레스 상태에 파괴 모듈이 추천된다.

신설 5종: `focus`(11) · `sleep`(3) · `discharge`(2) · `energize`(1) · `play`(8)

기각한 제안 2종: `absorb`(무한 감각 몰입 — `play` + theme `no-endpoint`로 흡수),
`switch`(맥락 전환 — 기존 어휘로 충분).

**BE 동기화 완료.** `roulin_concierge/taxonomy.py`의 `NEED_TAGS`가 이 12종을 그대로
재사용하고, `care` 카탈로그 행에 신규 5종을 전부 붙였다(마이그레이션
`0013_reseed_expanded_need_tags`). `meditation`·`sounds`에는 `sleep`을 추가했다.

### discharge 라우팅 가드 (`recommend.js`)

`smash`·`plates`가 처음으로 엔진 후보에 들어오면서 함께 넣었다:

```js
if (mod.need.includes('discharge') && (signal.acuteDistress || c > CRISIS_RANK.none)) return false
```

safetyLevel 상향은 SW 판단 대기 중이므로 **등급이 아니라 라우팅으로** 막았다.
SW가 caution을 확정하면 이 가드는 `_safetyAllows`에 흡수돼 제거 가능하다.

## 2. 데이터 오류 교정

- **`hasEndRating` 8건이 거짓이었다.** registry가 27개를 `true`로 두고 있었으나
  `<EndRating`을 실제 렌더하는 건 19개뿐. 거짓 8건: `mood compassion sound sand
  bubble leaf worry goodthings` (소스에 import 자체가 없다).
- **`finger.durationSec: 100 → 40`** — 코드는 `4000ms × 2방향 × PEAKS 5`로 정확히 40초.
  2.5배 과대라 "이 섹션 최단 모듈"이라는 유일한 포지션이 지워져 있었다.
- **`follow.durationSec: 80 → 70`** — `SESSION_MS = 70000` 하드코딩.
- 그 외 durationSec 12건 재산출(대부분 타이머 구간만 세고 intro/settle/close를 뺀 값이었다).
- **`music`·`morningsong`의 `themes: ['music']` 삭제** — 2026-07-10 A안 개편으로 곡
  추천이 폐기됐다. `src/content/musicPool.json`(54곡)은 **죽은 콘텐츠**.
- **`comfortdraw.contra`에서 "따끔 모드" 삭제** — 존재하지 않는 기능에 대한 금기라
  게이트 로직이 파싱하면 오작동한다.
- **`compassion.type: tool → practice`** — 산출물이 없고 실체는 8초×2 타이머 가이드.
- **`dayclose`의 theme `sleep` 삭제** — 코드·카피 어디에도 수면 내용이 없다.
  실제 수면 모듈은 `worry`(걱정 비우기).
- **`checkin.js`의 `ANGER_IDS`에 `plates` 추가** — 누락돼서 '화가 나요' 칩에서
  접시 깨기가 영영 안 나왔다.
- **`bored` 칩 `dominantNeed: savor → play`**, `modulesForCategory('uplift')`에
  `energize` 포함(bodywake가 savor에서 빠져나갔으므로).

## 3. 보류 — 임상(SW) 판단 대기

registry의 `contra`에 `SW확정필요` 마커로 남겨뒀다. **코드 동작은 바꾸지 않았다.**

| 모듈 | 현재 | 제안 | 근거 |
|---|---|---|---|
| `butterfly` 나비 포옹 | general | **caution** | 1초 간격 양측성 자극(EMDR 파생). 트라우마 기억 처리 맥락 단독 사용 시 각성 상승 가능. 인트로 가드 카피 없음 |
| `smash` 터뜨리기 | general | **caution** | 카타르시스 가설 역효과(각성 상승형 활동은 분노를 유지·증폭). 완화 요인: 표적이 추상 덩어리 + "누구를 해치는 게 아니라" 가드 카피 존재 |
| `plates` 접시 깨기 | general | **caution (smash보다 상위)** | 표적이 실물 도자기, 행위가 망치 쥔 손 — 기물파손 리허설에 더 가깝다. **smash에 있는 가드 카피가 없다** |
| `clean` 말끔 클리닝 | general | **caution** | 고름 가닥·짜낸 자리를 의도적으로 사실감 있게 렌더. 피부 뜯기(excoriation) 리허설·정상화 소지 |
| `earclean` 귀 청소 | general | **caution** | 귀 후비기 행동을 즐겁게 모델링(실제로는 비권장 행동). 외이도염 병력 |

`clean`·`earclean`은 임상 등급 판단을 기다리는 동안 **자동 추천에서는 이미 뺐다**(2026-07-27).
`registry.js`의 `noAutoSuggest: true`가 정본이고, `export-catalog.mjs`가 `no_auto_suggest`로
내려보내며 두 엔진이 같은 필드를 읽는다(`recommend.js`의 `isEligible`,
BE `care_suggestion._module_allowed` — 프롬프트 후보에서도 빠진다). 런처 8행 브라우즈에는
그대로 남아 사용자가 직접 고를 수 있다. safetyLevel과는 다른 축이다 — 등급은 위기 신호에
반응하는 임상 게이트이고, 이건 안전 신호와 무관한 "먼저 권하지는 않는다" 정책이다.

`still`(가만히)도 need에서 `soothe`를 빼 **집중 코너 전용**으로 좁혔다. 과각성 상태에
"손끝을 6px 이내로 유지"를 요구하면 되감기가 반복돼 실패 경험이 된다.

추가 임상 논점: 분노 코너 구성이 **발산 2 : 하향 1 : 정리 1**로 발산에 치우쳐 있다.
`smash`/`plates`의 settle은 문구 화면일 뿐 실제 하향조절 절차가 아니므로
**`cooldown` 후속 체이닝**을 권고한다. 또 두 모듈은 `type: 'practice'`라
`computeCooldownExcludes`가 쿨다운을 안 거는데, 분노 반추 방지 목적의 예외 적용이 필요하다.

## 4. 보류 — 사용 데이터 대기 (모듈 통합 후보 7건)

지금 지우면 잘 쓰이는 모듈을 감으로 날릴 위험이 있어 **targetStates로 결을 갈라두고**
실사용 데이터로 판단하기로 했다.

| 쌍 | 겹침 정도 |
|---|---|
| `capsule` ≈ `comfortdraw` | need·풀 톤·phase 구조·**카드 CSS까지 동일**. 차이는 뽑기 기계 연출뿐 |
| `morningsong` ≈ `music`(처짐) | `MORNING_SOUNDS`가 `SOUNDS_BY_MOOD.처짐`과 동일한 2트랙. 차이는 기분 선택 유무 |
| `order` ≈ `memory` | 난이도 3단·localStorage 최고기록·톤·"다시" 버튼까지 동일 |
| `ambient` ≈ `wave` | wave를 ambient의 "몰입 코스" 프리셋으로 흡수 가능 |
| `grow` ≈ `together` ≈ `wave` | 타임박스 타이머 구조 동일. 차이는 동반 연출(꽃/친구/사운드) |
| `smash` ≈ `plates` | 위 표 참조. 통합 시 **가드 카피가 있는 smash를 남길 것** |
| `follow` / `catch` / `still` | 메커니즘은 다르나 사용자 발화가 전부 "자꾸 딴생각이 들어요"로 수렴 |

집중 코너는 **11개 → 6~7개**가 적정이라는 게 전수 검토 결론이다.

## 5. 보류 — 별건 버그 (태깅과 무관, 미수정)

- **⚠️ 음성 안내가 사실상 전부 죽어 있다(2026-07-28 발견, 최우선).**
  `scripts/voice-lines.mjs`에 등록된 57개 문구 중 **음원이 있는 것이 0개**다.
  `voiceManifest.json`의 59개 엔트리는 전부 **옛 문구**로, 문구를 고친 뒤
  `node scripts/generate-voice.mjs`를 돌리지 않아 매니페스트가 현재 문구와 완전히 어긋났다.

  재생 우선순위(① 정적 음원 → ② `/api/tts` → ③ 브라우저 TTS)에서 ①이 전부 미스,
  로컬은 Vite가 `/api`를 서빙하지 않아 ②도 실패 → ③으로 떨어진다. 그런데 **iOS Safari는
  사용자 제스처 직후가 아니면 `speechSynthesis`를 조용히 무시**한다. `tts.js`에 타임아웃
  가드(글자수×250ms, 최소 3초)가 있어 **화면은 계속 진행되고 소리만 없다** — 그래서 첫
  문장만 들리고 나머지는 조용한 것처럼 보인다(시뮬레이터에서 `몸 훑기`로 실측).

  영향 모듈 10개(음성 안내를 쓰는 전부): STOP 6 · 풍선 호흡 1 · 나비 포옹 1 ·
  한 잔의 시간 7 · 현재 순간 7 · 자기 다독임 5 · 오늘의 세 가지 5 ·
  좋은 순간 머무르기 4 · 몸 풀어주기 9 · 몸 훑기 12.

  특히 `몸 훑기`는 **눈을 감는 것이 전제**라 음성이 없으면 화면만 움직이는 2분이 된다.

  고치는 법: `.env.local`에 `ELEVENLABS_API_KEY`를 채우고 `node scripts/generate-voice.mjs`
  (변경분만 생성) → mp3 + 매니페스트 커밋 → 배포. Vercel에는 키가 sensitive라 `env pull`로
  안 내려온다.

- **`SoundGarden.jsx`가 `isMuted`를 참조하지 않는다** — 음소거해도 차임이 울린다.
  다른 Web Audio 모듈(ButterflyHug·BubbleWrap 등)은 존중한다.
- **`CoolDown.jsx`에 일시정지·건너뛰기가 없다** — CLAUDE.md의 "타이머 모듈은 항상
  일시정지/건너뛰기 제공" 원칙 위반.
- **`BodyScan.jsx` intro에 통증 가드 카피가 없다** — `BodyRelease`·`BodyWake`는 갖고 있다.
- **`parking` → `focuslaunch` 핸드오프**(`roulin_focus_task` localStorage)가 registry에
  기록돼 있지 않다. 유일한 모듈 간 연결인데 컨시어지가 이 순서를 추천할 수 없고,
  CLAUDE.md의 "모듈 간 내비게이션 없음" 원칙과도 실제 코드가 어긋난다.
- **가변 길이 모듈을 대표값 하나로 표현 중.** `grow` 180~1500초(8배 폭), `together`·
  `ambient`는 종료 조건 자체가 없다. `durationOptions[]` / `openEnded` 필드 신설 검토.
- `clean`·`earclean`은 혐오 민감·행동 리허설 이슈 때문에 **자동 추천에서 제외하고
  최초 진입은 사용자 선택으로만** 두는 것이 안전한 출발점이라는 의견(contra에 기록).

## 6. targetStates는 매칭 키가 아니라 예시다 — 실측 결론

`targetStates`가 "그렇게 정확히 말하는 사용자가 없다"는 우려를 실 LLM으로 검증했다.

**① 모호하면 이 필드까지 가지 않는다.** 짧고 에두른 발화 10개("그냥 좀 그래요", "아 진짜
힘들다", "잠 못 잤어요" 등) → **10/10 되물음**. 신호가 없으면 억지 추천을 하지 않는다.

**② 어휘가 안 겹쳐도 걸린다.** 일부러 한 글자도 겹치지 않게 쓴 5개 → **5/5 통과**.

| 발화 | 걸린 앵커 | 고른 모듈 |
|---|---|---|
| 검사 결과 듣기 전에 손이 떨려요 | 발표·면접 직전이라 몸이 굳는다 | 호흡 원 |
| 밤마다 옛날 실수가 떠올라요 | 같은 생각이 몇 시간째 맴돈다 | 생각 흘려보내기 |
| 새벽 세 시인데 눈만 뜨고 있어요 | 아무것도 하기 싫고 그냥 누워 있고 싶다 | 스르르 |
| 동생 때문에 폭발할 것 같아요 | 터뜨리기를 하고 나서 가라앉히고 싶다 | 식히기 |
| 점심 먹고 나면 정신이 나가요 | 오후에 몸이 축 처져서 | 몸 깨우기 |

**결론: 일반화되는 건 상태, 안 되는 건 해법이다.** 그래서 특정성을 낮추는 게 아니라
(그러면 soothe 27개가 다시 구분 불가) **상태문 비중을 보장하는** 쪽으로 정리했다.
규칙은 `registry.js` 헤더에 못박아 뒀다.

188개를 전수 검토해 **24개**를 상태문으로 교체했다(키워드 grep은 12개만 잡았다 — 기준을
"모듈의 메커니즘·스펙·다른 모듈을 지목하는 문장"으로 잡아야 나머지가 드러난다).

가장 나빴던 건 **`plates`(접시 깨기)로, 3문장이 전부 해법문이라 상태 앵커가 0개**였다
("한 방 세게 내리치고 싶다", "연타보다 제대로 한 번씩 부수고 싶다", "깨지는 소리가…").
사용자가 저렇게 말하려면 이미 이 모듈을 알아야 한다. `smash`와의 변별축(연타 vs 한 방)은
감정 서술로 옮겨 유지했다 — "잘게 푸는 것보다 한 번에 쏟아내고 싶다".

숫자·스펙이 들어간 것들도 걷어냈다: `finger`의 "딱 40초만", `grow`의 "25분만",
`winddown`의 "5~15분 정해 두고". 사용자는 모듈 길이를 모른다.

의도적으로 남긴 1개: `reset`의 "딱 1분만 끊고 다시 하고 싶다" — 자연스러운 발화이고
이 모듈의 유일한 변별자(초경량)다.

교체 후 실 LLM 재검증 15/15 유지 — 앵커를 바꿔도 모듈 선택이 흔들리지 않았다.

## 7. ⚠️ 프롬프트는 파일이 아니라 DB가 정본이다

`0002_seed_prompts`가 **한 번만** 파일→DB로 복사하고, 이후 `load_prompt()`는 활성 DB 행을
우선한다. **파일을 고쳐도 이미 시드된 환경에는 영원히 반영되지 않는다.** 실제로 두 가지가
어긋나 있었다(로컬 DB 행 기준 2026-07-24):

- system: need 용어집이 **아예 없었다** → 카탈로그에 `[focus]`·`[discharge]`가 보이는데
  그게 무슨 방향인지 모델이 몰랐다. 특히 discharge가 각성을 *올리는* 개입이라는 정보가 없어
  흥분 상태에 파괴 모듈이 뽑힐 여지가 있었다.
- user: `{recent_suggestions}` 플레이스홀더가 없었다 → `suggest_care_module()`이 계산해
  넘기는 최근 제안 이력이 `render()`에서 조용히 버려졌다(템플릿에 없는 키는 무시된다).
  **반복 억제 기능이 죽어 있었다.**

`roulin-be`의 `0015_reseed_care_suggestion_prompts`가 파일 내용으로 되돌린다. 기존 content는
`<key>.bak-20260727` 비활성 행으로 백업하며(그 키는 파일 경로가 아니라 코드가 조회하지 않는다),
`reverse()`가 되살린다. **프로덕션 배포 전 admin에서 이 두 프롬프트의 실제 내용을 확인할 것** —
관리자가 손으로 튜닝해 둔 내용이 있으면 백업 행에서 병합해야 한다.

## 8. 반영 절차 (registry를 고칠 때마다)

```bash
node scripts/export-catalog.mjs
cp care-module-catalog.json ../roulin-be/apps/roulin_agent/care_module_catalog.json
```

BE는 이 JSON 사본만 읽는다. 재동기화를 빼먹으면 컨시어지는 옛 카탈로그로 모듈을 고른다.
