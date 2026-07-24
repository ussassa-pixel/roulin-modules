# Tier 1 — 이탈·버그 아웃라이어 교정 설계

- **대상:** `roulin-modules` 3개 모듈 — **STOP · braindump · ambient**
- **작성:** 2026-07-22
- **상위 문서:** [design-unification-2026-07-22.md](../../design-unification-2026-07-22.md) (§4 c-list, §5 Tier 1)
- **전제:** Tier 0 kit(`feat/module-kit`) 위에 얹음 — `ModuleIntro` 등 kit 사용 가능.

## 검증으로 조정된 범위
감사 c-list 5종을 코드로 재검증한 결과:
- **balloon = 제외.** "때 음성 안내 켜짐"은 버그가 아니라 `🔊 음성 안내 켜짐` 토글 버튼이며, 헤드리스 스크린샷에서 이모지가 깨져 보였을 뿐(`BalloonBreathing.jsx:111-117`).
- **finger = Tier 2로 이월.** running 단계는 프리미엄 다크 BreathRidge(`FingerBreathing.jsx:107-147`); 인트로 `preview`만 크림 위에서 흐릿(경미). 인트로 통일은 Tier 2 몫.
- **남는 Tier 1 = STOP · braindump · ambient.**

---

## ① STOP — 빨강 순치 (`src/modules/StopCard.jsx`)
**문제:** 'stop' 단계 원이 네온 빨강(`#ef4444/#dc2626/#b91c1c`)이라 앰버/크림/흙빛 팔레트에서 이탈(`StopCard.jsx:77-92`). **기능(충동 멈춤 신호)상 빨강 의도는 유지**하되 채도만 순치.

**결정:** 따뜻한 **테라코타/벽돌**로 톤다운(사용자 승인).

**변경 (색값만, 로직·애니메이션·구조 무변경):**
| 위치 | 현재 | 변경 |
|---|---|---|
| 외곽 펄스 `background` (`:77`) | `#DC2626` | `#A84A30` |
| 원 gradient (`:82`) | `#ef4444 0% / #dc2626 55% / #b91c1c 100%` | `#C4603F 0% / #A84A30 55% / #8F3D28 100%` |
| boxShadow (`:84`) | `0 0 0 3px #dc2626, 0 12px 40px rgba(220,38,38,0.4)` | `0 0 0 3px #A84A30, 0 12px 40px rgba(143,61,40,0.38)` |
| 흰 테두리 `7px solid #fff` | 유지 | 유지 |
| "STOP" 글자 흰색 | 유지 | 유지 |
| 부제색 (`:90`) `text-[#b91c1c]` | | `text-[#8F3D28]` |

- 색은 `StopCard` 상단 상수 `STOP_COLORS`로 모아 정의(가독성). 다른 파일·토큰 무접촉.
- 나머지 단계(breath/observe/proceed)는 이미 온-팔레트 → 무변경.

## ② braindump — 일러스트 젬화 (`src/modules/BrainDump.jsx` `MindIcon`만)
**문제:** `MindIcon`이 흰 머리 실루엣에 **하드 회색 외곽선 `#c9c2b2`**(`BrainDump.jsx` MindIcon)라 크림 위에서 클립아트처럼 조악. 글래스 젬 패밀리(WorryDump 달·LeafFloating 잎)와 이질적.

**변경 (`MindIcon` 내부만):**
- **유지:** 앰버 후광(`#mi-halo`), 떠다니는 앰버 생각-점 6개(`animate-breath`) — 좋은 모티프.
- **교체:** 머리 실루엣 `<path>`의 `fill="#fff" stroke="#c9c2b2"` → **부드러운 글래스 젬**:
  - 하드 회색 stroke 제거.
  - `fill`을 소프트 라디얼 그라데이션 `#mind-gem`으로: `#FBFAF4`(중심) → `#ECE6D8`(가장자리), 아주 옅게.
  - 좌상단 흰 하이라이트 타원 1개(젬 광택, opacity ~0.6) 추가.
  - 아주 옅은 가장자리 `stroke="rgba(17,35,56,0.06)" strokeWidth="1"`(윤곽만 살짝, 회색 클립아트 느낌 제거).
- 머리 실루엣 **모양(path d)은 유지**(머릿속 은유 유지), 렌더만 젬화.
- intro 구조·텍스트·`시작하기` 버튼은 그대로(kit 마이그레이션은 Tier 2).

## ③ ambient — 인트로 추가 (`src/modules/FocusSound.jsx`)
**문제:** 컴포넌트가 믹서 상태로 바로 시작 → **인트로 없이 믹서 직행**(`FocusSound.jsx:17-`). 다른 모듈은 전부 인트로 1장을 거치는데 혼자 이탈.

**변경:**
- `phase` 상태 추가, 초기값 `'intro'`. `'intro'`면 인트로, `'mixer'`면 기존 믹서.
- **인트로는 kit `ModuleIntro`를 처음 실제 사용**(도그푸딩). ambient 믹서가 다크 톤이므로 `dark`로:
  ```jsx
  if (phase === 'intro') return (
    <ModuleFrame onExit={onExit} dark>
      <div className="min-h-screen" style={{ background: 'radial-gradient(ellipse at 50% 30%, #1b2a40 0%, #0e1a2c 80%)' }}>
        <ModuleIntro dark
          title="집중 소리"
          desc={'비·파도·바람·모닥불을 섞어\n나만의 배경음을 만들어요.'}
          cta="소리 고르기"
          onStart={() => setPhase('mixer')} />
      </div>
    </ModuleFrame>
  )
  ```
  - **다크 배경은 호출자 책임**(Tier 0 리뷰 노트) — 믹서 render의 실제 배경색과 동일하게 래퍼에 지정.
- **믹서 로직(Web Audio·레이어·pop·buildAudio)·믹서 UI는 무변경.** 오디오는 사용자 상호작용/믹서 마운트 시 생성되던 대로 유지(인트로에선 오디오 미생성).

---

## 검증
- **ambient:** vitest — 최초 렌더에 인트로(제목 "집중 소리")가 보이고 믹서 슬라이더는 아직 없음 → CTA(`소리 고르기`) 클릭 → 믹서(슬라이더) 등장. (jsdom엔 `AudioContext` 없음 → `buildAudio`는 `null` 반환 가드로 무해, `FocusSound.jsx:38`.)
- **STOP·braindump:** 색·SVG 시각 변경이라 유닛테스트 가치 낮음 → (a) 렌더 스모크(각 모듈 해당 화면이 에러 없이 렌더) + (b) 브라우저 실측/시각 확인(stop 원 배경에 네온 `#ef4444` 부재 확인, MindIcon에 `#c9c2b2` 부재 확인).
- 공통: `npm run build`·`npm run test:run`·kit/test lint 그린. 기존 플로우·다른 모듈·mom WIP 무접촉.

## 범위 밖
- balloon(버그 아님)·finger(Tier 2 인트로 통일)·나머지 58개 kit 마이그레이션(Tier 2)·아키타입 재분류(Tier 3).
- STOP 색을 공용 `warn` 토큰으로 승격 — 이번엔 로컬 상수, 여러 모듈이 경고색을 쓰게 되면 그때 토큰화.
