# Tier 1 — 아웃라이어 교정 구현 계획 (STOP · braindump · ambient)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 가장 눈에 띄는 디자인 아웃라이어 3개를 교정 — STOP 빨강을 테라코타로 순치, braindump 조악한 머리 일러스트를 글래스 젬으로, ambient에 인트로 화면 추가(kit `ModuleIntro` 첫 사용).

**Architecture:** 3개 모듈 파일만 수정. STOP·braindump는 색/SVG만 바꾸고 로직·플로우 무변경. ambient는 `phase` 게이트 하나 추가해 믹서 앞에 `ModuleIntro`를 끼운다(믹서 로직 무변경). Tier 0 kit(`feat/module-kit`) 위에서 작업해 `ModuleIntro`를 쓴다.

**Tech Stack:** React 19, Vite, Tailwind 3, vitest + @testing-library/react.

## Global Constraints

- **브랜치:** `feat/module-kit`에서 파생한 `feat/tier1-outliers`. (kit이 필요하므로 master가 아니라 kit 브랜치 기준.)
- **mom WIP 보호:** working tree에 mom 미커밋 파일(`src/App.jsx`, `src/content/sections.js`, `src/modules/MomComfort.jsx`, `src/content/momComfort.json`, `docs/mom-comfort-spec.md`)이 있다. **`git add -A`/`git add .` 절대 금지** — 태스크가 만든/고친 파일만 개별 `git add`.
- **범위 격리:** 이 계획은 `src/modules/StopCard.jsx`, `src/modules/BrainDump.jsx`, `src/modules/FocusSound.jsx` **3개만** 수정. 다른 모듈·kit·토큰·App.jsx·mom 파일 무변경.
- **기존 동작 보존:** 각 모듈의 단계 전이·음성·믹서 오디오 로직은 바꾸지 않는다. STOP/braindump는 시각만, ambient는 앞에 화면 한 장만 추가.
- **STOP 테라코타 값(확정):** 펄스 `#A84A30` / 원 gradient `radial-gradient(circle at 38% 32%, #C4603F 0%, #A84A30 55%, #8F3D28 100%)` / boxShadow `0 0 0 3px #A84A30, 0 12px 40px rgba(143,61,40,0.38)` / 부제 `text-[#8F3D28]` / 흰 테두리·흰 STOP 글자·펄스 애니메이션 유지.
- **ambient 다크 배경(확정):** `radial-gradient(ellipse at 50% 30%, #1b2a40 0%, #0e1a2c 80%)` (믹서와 동일).
- **검증:** 매 태스크 `npx vitest run <해당 테스트>` + 마지막에 `npm run build`·`npm run test:run`·`npx eslint src/modules/<파일>` 그린. 패키지 매니저 **npm**.

---

## File Structure

| 파일 | 변경 |
|---|---|
| `src/modules/StopCard.jsx` (수정) | 'stop' 단계 색값을 `STOP_COLORS` 상수로 모아 테라코타로 교체 |
| `src/modules/BrainDump.jsx` (수정) | `MindIcon`의 머리 실루엣을 글래스 젬으로(회색 stroke 제거, 소프트 그라데이션+하이라이트), 후광·생각-점 유지 |
| `src/modules/FocusSound.jsx` (수정) | `phase` 상태 추가 → 믹서 앞 `ModuleIntro`(dark) 인트로 |
| `src/modules/FocusSound.test.jsx` (생성) | 인트로→믹서 전환 테스트 |

---

## Task 1: STOP 빨강 → 테라코타 (`src/modules/StopCard.jsx`)

**Files:**
- Modify: `src/modules/StopCard.jsx` (색값만; 'stop' phase 블록 `:70-97` 및 상단 상수)

**Interfaces:**
- Consumes: 없음.
- Produces: 없음(외부 노출 변화 없음).

- [ ] **Step 1: 브랜치 준비 (한 번만)**

```bash
cd roulin-modules
git checkout feat/module-kit
git checkout -b feat/tier1-outliers
git branch --show-current   # feat/tier1-outliers 확인
```
> mom WIP 파일은 미스테이징으로 따라온다 — 건드리지 말 것.

- [ ] **Step 2: 색 상수 추가**

`src/modules/StopCard.jsx` 상단(다른 상수 근처, `const OBSERVE_TEXTS` 아래)에 추가:
```jsx
// 'stop' 단계 원 색 — 네온 빨강 대신 팔레트에 앉는 따뜻한 테라코타(경고 의도는 유지)
const STOP_COLORS = {
  pulse: '#A84A30',
  gradient: 'radial-gradient(circle at 38% 32%, #C4603F 0%, #A84A30 55%, #8F3D28 100%)',
  shadow: '0 0 0 3px #A84A30, 0 12px 40px rgba(143,61,40,0.38)',
}
```

- [ ] **Step 3: 'stop' 단계 색 교체**

`if (phase === 'stop')` 블록에서 아래 4곳을 교체(구조·클래스·크기·애니메이션은 그대로):
```jsx
// 외곽 펄스
<div className="absolute inset-0 rounded-full animate-stop-pulse" style={{ background: STOP_COLORS.pulse, opacity: 0.18 }} />
// 원 본체
<div
  className="absolute inset-0 m-auto rounded-full flex items-center justify-center"
  style={{
    width: 220, height: 220,
    background: STOP_COLORS.gradient,
    border: '7px solid #fff',
    boxShadow: STOP_COLORS.shadow,
  }}
>
  <span className="font-serif text-white tracking-[0.06em]" style={{ fontWeight: 700, fontSize: 62 }}>STOP</span>
</div>
// 부제
<p className="text-[16px] font-light text-[#8F3D28] tracking-wide">
  지금, 하던 것을 멈춰요
</p>
```

- [ ] **Step 4: 렌더 스모크 테스트로 무에러 확인**

`src/modules/StopCard.test.jsx` 생성:
```jsx
import { render, screen } from '@testing-library/react'
import { SpeechProvider } from '../context/SpeechContext'
import StopCard from './StopCard'

// 'stop' 단계가 에러 없이 렌더되고 테라코타 값을 쓰는지(네온 빨강 부재) 확인
it('renders the STOP phase without the old neon red', () => {
  const { container } = render(
    <SpeechProvider><StopCard onExit={() => {}} /></SpeechProvider>,
  )
  expect(screen.getByText('STOP')).toBeInTheDocument()
  const html = container.innerHTML
  expect(html).not.toContain('#ef4444')
  expect(html).not.toContain('#dc2626')
  expect(html).toContain('#A84A30')
})
```
> `StopCard`는 `useSpeech`를 쓰므로 `SpeechProvider`로 감싼다. `prefetchTts`/`speak`는 브라우저 API에 기대지만 jsdom에서 no-op/실패해도 렌더는 진행된다 — 렌더가 throw하면 그때 report.

- [ ] **Step 5: 테스트 실행**

Run: `npx vitest run src/modules/StopCard.test.jsx`
Expected: PASS. (만약 `SpeechProvider`/tts가 jsdom에서 throw하면 BLOCKED로 보고 — controller가 mock 전략을 준다.)

- [ ] **Step 6: 커밋**

```bash
git add src/modules/StopCard.jsx src/modules/StopCard.test.jsx
git commit -m "fix(stop): 네온 빨강을 팔레트 테라코타로 순치"
```

---

## Task 2: braindump 머리 일러스트 젬화 (`src/modules/BrainDump.jsx` `MindIcon`)

**Files:**
- Modify: `src/modules/BrainDump.jsx` (`MindIcon` 함수 내부만)

**Interfaces:**
- Consumes: 없음.
- Produces: 없음.

- [ ] **Step 1: `MindIcon` 교체**

`MindIcon` 함수 전체를 아래로 교체(후광·생각-점 유지, 머리 fill/stroke만 젬화):
```jsx
function MindIcon() {
  const dots = [[40, 34, 2.4], [58, 24, 1.8], [30, 52, 1.6], [66, 46, 2.0], [48, 44, 1.4], [72, 62, 1.6]]
  return (
    <svg width="104" height="104" viewBox="0 0 104 104" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="mi-halo" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#E0A33E" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E0A33E" stopOpacity="0" />
        </radialGradient>
        {/* 머릿속 젬 — 소프트 라이트 그라데이션(하드 회색선 대체) */}
        <radialGradient id="mind-gem" cx="42%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FBFAF4" />
          <stop offset="70%" stopColor="#F1ECDF" />
          <stop offset="100%" stopColor="#ECE6D8" />
        </radialGradient>
      </defs>
      <circle cx="52" cy="50" r="50" fill="url(#mi-halo)" />
      {/* 머리 옆모습 — 젬 채움 + 아주 옅은 윤곽(회색 클립아트 제거) */}
      <path d="M 30 82 Q 18 56, 34 38 Q 50 20, 74 30 Q 90 38, 86 58 Q 84 70, 74 72 Q 72 82, 66 82 L 66 90 L 44 90 L 44 82 Z"
        fill="url(#mind-gem)" stroke="rgba(17,35,56,0.06)" strokeWidth="1" strokeLinejoin="round" />
      {/* 좌상단 젬 광택 */}
      <ellipse cx="44" cy="42" rx="10" ry="7" fill="#ffffff" opacity="0.55" style={{ transform: 'rotate(-18deg)', transformOrigin: '44px 42px' }} />
      {/* 떠다니는 생각 점 (유지) */}
      {dots.map(([x, y, r], i) => (
        <circle key={i} cx={x + 6} cy={y} r={r} fill="#E0A33E" opacity={0.5 + (i % 3) * 0.15}
          className="animate-breath" style={{ animationDuration: `${5 + i}s`, transformOrigin: `${x + 6}px ${y}px` }} />
      ))}
    </svg>
  )
}
```

- [ ] **Step 2: 렌더 스모크 테스트**

`src/modules/BrainDump.test.jsx` 생성:
```jsx
import { render, screen } from '@testing-library/react'
import { SpeechProvider } from '../context/SpeechContext'
import BrainDump from './BrainDump'

it('renders the intro with the gem illustration (no grey clip-art stroke)', () => {
  const { container } = render(
    <SpeechProvider><BrainDump onExit={() => {}} /></SpeechProvider>,
  )
  expect(screen.getByText('머릿속 비우기')).toBeInTheDocument()
  const html = container.innerHTML
  expect(html).not.toContain('#c9c2b2')      // 옛 회색 stroke 제거 확인
  expect(html).toContain('url(#mind-gem)')   // 젬 채움 적용 확인
})
```
> `BrainDump`가 `useSpeech`를 안 쓰면 `SpeechProvider` 래핑은 무해하다(있어도 됨). throw 나면 래핑 제거하고 재시도.

- [ ] **Step 3: 테스트 실행**

Run: `npx vitest run src/modules/BrainDump.test.jsx`
Expected: PASS.

- [ ] **Step 4: 커밋**

```bash
git add src/modules/BrainDump.jsx src/modules/BrainDump.test.jsx
git commit -m "fix(braindump): 회색 머리 일러스트를 글래스 젬으로"
```

---

## Task 3: ambient 인트로 추가 (`src/modules/FocusSound.jsx`)

**Files:**
- Modify: `src/modules/FocusSound.jsx` (import + `phase` 상태 + 인트로 분기)
- Create: `src/modules/FocusSound.test.jsx`

**Interfaces:**
- Consumes: kit `ModuleIntro` (`import { ModuleIntro } from '../components/kit'`), 기존 `ModuleFrame`.
- Produces: 없음.

- [ ] **Step 1: 실패 테스트 작성**

`src/modules/FocusSound.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { SpeechProvider } from '../context/SpeechContext'
import FocusSound from './FocusSound'

const renderIt = () => render(
  <SpeechProvider><FocusSound onExit={() => {}} /></SpeechProvider>,
)

describe('FocusSound intro', () => {
  it('shows an intro before the mixer', () => {
    renderIt()
    expect(screen.getByText('집중 소리')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '소리 고르기' })).toBeInTheDocument()
    // 믹서 레이어 라벨(예: 브라운 노이즈)은 아직 없음
    expect(screen.queryByText('브라운 노이즈')).toBeNull()
  })
  it('enters the mixer when the CTA is clicked', () => {
    renderIt()
    fireEvent.click(screen.getByRole('button', { name: '소리 고르기' }))
    expect(screen.getByText('브라운 노이즈')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/modules/FocusSound.test.jsx`
Expected: FAIL (인트로 없음 → "소리 고르기" 버튼 못 찾음, 또는 믹서 라벨이 처음부터 존재).

- [ ] **Step 3: import 추가**

`FocusSound.jsx` 상단 import에 추가:
```jsx
import { ModuleIntro } from '../components/kit'
```
(기존 `useState`에 이미 포함되어 있음 — 없으면 `useState` import 확인.)

- [ ] **Step 4: phase 상태 + 인트로 분기 추가**

`export default function FocusSound({ onExit })` 본문 최상단 상태 선언부에 추가:
```jsx
const [phase, setPhase] = useState('intro')
```
그리고 기존 믹서 `return (...)` **바로 앞**에 인트로 분기를 삽입:
```jsx
if (phase === 'intro') {
  return (
    <ModuleFrame onExit={onExit} dark>
      <div className="min-h-screen" style={{ background: 'radial-gradient(ellipse at 50% 30%, #1b2a40 0%, #0e1a2c 80%)' }}>
        <ModuleIntro
          dark
          title="집중 소리"
          desc={'비·파도·바람·모닥불을 섞어\n나만의 배경음을 만들어요.'}
          cta="소리 고르기"
          onStart={() => setPhase('mixer')}
        />
      </div>
    </ModuleFrame>
  )
}
```
> 믹서 로직(`buildAudio`·레이어·`pop`·`resetAll`)·믹서 JSX는 그대로. 오디오는 기존처럼 사용자 상호작용/믹서 마운트 시 생성 — 인트로에선 생성 안 됨. `phase`는 다른 곳에서 참조하지 않는다(믹서 분기는 인트로 아래 기존 return 그대로).

- [ ] **Step 5: 테스트 통과 확인**

Run: `npx vitest run src/modules/FocusSound.test.jsx`
Expected: PASS (2/2). (jsdom엔 `AudioContext` 없음 → `buildAudio`가 `null` 반환 가드로 무해.)

- [ ] **Step 6: 커밋**

```bash
git add src/modules/FocusSound.jsx src/modules/FocusSound.test.jsx
git commit -m "feat(ambient): 믹서 앞 인트로 추가(kit ModuleIntro 첫 사용)"
```

---

## Task 4: Tier 1 회귀 확인 (통합)

**Files:** 없음(검증만).

- [ ] **Step 1: 전체 테스트**

Run: `npm run test:run`
Expected: 모든 테스트 파일 통과(Tier 0 25개 + Tier 1 신규 STOP/BrainDump/FocusSound 테스트).

- [ ] **Step 2: 빌드**

Run: `npm run build`
Expected: exit 0.

- [ ] **Step 3: lint (신규/수정 파일 클린)**

Run: `npx eslint src/modules/StopCard.jsx src/modules/BrainDump.jsx src/modules/FocusSound.jsx src/modules/StopCard.test.jsx src/modules/BrainDump.test.jsx src/modules/FocusSound.test.jsx`
Expected: 0 errors. (기존 레포 전반의 사전 lint 에러는 범위 밖 — 이 파일들만 클린이면 됨. 단, 수정한 모듈이 원래 갖고 있던 사전 에러가 있으면 그대로 두고 report에 기록.)

- [ ] **Step 4: 범위 무변경 확인**

Run: `git status --short`
Expected: 커밋 안 된 변경은 mom WIP(App.jsx·sections.js·mom 파일)뿐. Tier 1이 만든 3개 모듈+3개 테스트는 이미 커밋됨. 다른 모듈·kit·토큰 미변경.

- [ ] **Step 5: 시각 확인 노트(수동)**

dev 서버(`npm run dev -- --host 127.0.0.1 --port 5175`)에서 브라우저로:
- STOP: `/care/app/?module=stop` — 원이 테라코타(네온 빨강 아님)인지
- braindump: `/care/app/?module=braindump` — 머리 일러스트가 젬(회색선 없음)인지
- ambient: `/care/app/?module=ambient` — 인트로가 먼저 뜨고 "소리 고르기" → 믹서인지
콘솔 에러 0. (자동 스크린샷은 이 환경에서 불안정 — 컨트롤러가 read_page/JS 실측으로 대체 검증.)

---

## Self-Review

**Spec coverage(2026-07-22-tier1-outliers-design.md 기준):**
- ① STOP 테라코타 → Task 1 (색상수+4곳 교체+스모크) ✅
- ② braindump 젬화(회색 stroke 제거·후광/점 유지) → Task 2 ✅
- ③ ambient 인트로(kit ModuleIntro dark, 믹서 배경 매칭) → Task 3 ✅
- 검증(ambient 전환 테스트·STOP/braindump 스모크·build/test/lint) → Task 3 테스트 + Task 4 ✅
- 범위 밖(balloon·finger·기타 kit 마이그레이션) 유지 ✅

**Placeholder scan:** STOP hex·ambient 배경·braindump 그라데이션 전부 확정값. "TBD" 없음. ✅

**Type/consistency:** `ModuleIntro` import 경로 `../components/kit`(Task 8 barrel과 일치), CTA 라벨 "소리 고르기"가 Task 3 코드·테스트 양쪽 동일. STOP 상수명 `STOP_COLORS` 일관. ✅

**리스크 노트:** `SpeechProvider`/tts가 jsdom에서 throw하면 Task 1/2 스모크가 BLOCKED될 수 있음 — 그 경우 controller가 tts mock(setup에 `vi.mock('../lib/tts')`) 전략을 제공한다.
