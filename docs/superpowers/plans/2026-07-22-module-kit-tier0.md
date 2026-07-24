# 돌봄모듈 Tier 0 (토큰 + 공유 kit) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** roulin-modules에 타입/색 토큰과 공유 컴포넌트 kit(`src/components/kit/`)을 만들어, 이후 모든 모듈이 "조립만 하면 어긋날 수 없는" 디자인 기반을 세운다. **기존 모듈의 화면은 하나도 바꾸지 않는다.**

**Architecture:** ① 단일 소스 토큰(`src/styles/tokens.js`)을 만들고 `tailwind.config.js`가 이를 import해 타입 스케일(6단계)·`navy-hover`를 등록한다. ② `src/components/kit/`에 프리미티브(Button 3종·TextField/TextArea·DurationChips·StepScene 승격·ModuleIntro·ResultCard)를 만들고, 각 프리미티브에 모바일 규칙(44px 터치·세이프에어리어·폰트 하한)을 내장한다. ③ vitest로 유닛 테스트, dev 전용 `kit.html` 갤러리로 시각 확인. 기존 `src/modules/*`·`ModuleFrame`은 Tier 0에서 건드리지 않는다(마이그레이션은 Tier 2+).

**Tech Stack:** React 19, Vite, Tailwind CSS 3, vitest + @testing-library/react + jsdom.

## Global Constraints

- **기존 모듈 화면 무변경.** `src/modules/**`, `src/App.jsx`, `src/content/sections.js`, `src/components/ModuleFrame.jsx`, `src/components/EndRating.jsx`를 **수정하지 않는다.** (`StepScene`만 이동 + 재export shim으로 무변경 유지)
- **미커밋 WIP 보호(`엄마의 위로`):** master 작업트리에 mom WIP(App.jsx·sections.js·MomComfort 등)가 미커밋 상태로 있다. **절대 `git add -A`/`git add .` 금지.** 커밋 시 이번 태스크가 만든 파일만 개별 `git add <경로>`로 스테이징한다.
- **브랜치:** `feat/module-kit`에서 작업(현 HEAD 기준). mom 파일은 스테이징하지 않으므로 커밋에서 자연히 배제된다.
- **토큰이 소스.** kit 컴포넌트는 팔레트 토큰/타입 토큰만 쓰고 인라인 hex를 새로 넣지 않는다(일러스트 SVG 내부 색은 예외).
- **모바일 규칙(프리미티브에 내장):** 모든 탭 대상 최소 `min-h-[44px]`(+칩은 `min-w-[44px]`), 프레임성 컴포넌트(ModuleIntro)는 `env(safe-area-inset-*)` 패딩, 본문 `text-body`(15) / 힌트 하한 `text-caption`(13) 이하 금지.
- **카피 톤:** 차분한 "~습니다/~봐요" 존대(레포 CLAUDE.md). 주석은 한국어, 편집 파일 스타일에 맞춘다.
- **검증 통과 기준:** `pnpm`이 아니라 **npm**. 매 태스크 `npx vitest run <해당 테스트>` 그린 + 마지막에 `npm run build`·`npm run lint` 그린.
- **신규 devDeps:** `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/dom`, `jsdom`.

---

## File Structure

| 파일 | 책임 |
|---|---|
| `src/styles/tokens.js` (생성) | 타입 스케일·색·터치 최소치의 단일 소스(JS) |
| `tailwind.config.js` (수정) | `tokens.js` import → `fontSize` 스케일 + `navy-hover` 등록 |
| `vitest.config.js` (생성) | jsdom + globals + setup |
| `src/test/setup.js` (생성) | `@testing-library/jest-dom` 로드 |
| `src/lib/cn.js` (생성) | className 조합 유틸 |
| `src/components/kit/Button.jsx` (생성) | `PrimaryButton`·`SecondaryButton`·`Choice` |
| `src/components/kit/TextField.jsx` (생성) | `TextField`·`TextArea` |
| `src/components/kit/DurationChips.jsx` (생성) | `DurationChips` |
| `src/components/kit/StepScene.jsx` (생성=이동) | 기존 `components/StepScene.jsx` 본체 이동 |
| `src/components/StepScene.jsx` (수정=shim) | `kit/StepScene`에서 재export(기존 import 경로 유지) |
| `src/components/kit/ModuleIntro.jsx` (생성) | 표준 인트로(제목+디바이더+art+설명+CTA) |
| `src/components/kit/ResultCard.jsx` (생성) | 결과 화면 표준 |
| `src/components/kit/index.js` (생성) | barrel export |
| `kit.html` + `src/kit/gallery.jsx` (생성) | dev 전용 시각 갤러리(프로덕션 빌드 입력 아님) |
| `*.test.jsx` (각 프리미티브 옆) | 유닛 테스트 |

---

## Task 1: 테스트 인프라(vitest) 도입

**Files:**
- Create: `vitest.config.js`, `src/test/setup.js`, `src/test/smoke.test.jsx`
- Modify: `package.json` (devDeps + scripts)

**Interfaces:**
- Produces: `npx vitest run` 실행 가능한 jsdom+globals 환경, `@testing-library/react`의 `render`/`screen` 사용 가능.

- [ ] **Step 1: 브랜치 생성 (mom WIP는 그대로 둠)**

```bash
cd roulin-modules
git checkout -b feat/module-kit
```
Expected: `Switched to a new branch 'feat/module-kit'` (mom WIP 파일들은 여전히 미스테이징 상태로 남음)

- [ ] **Step 2: devDeps 설치**

```bash
npm i -D vitest @testing-library/react @testing-library/jest-dom @testing-library/dom jsdom
```
Expected: exit 0.

- [ ] **Step 3: `vitest.config.js` 작성**

```js
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
```

- [ ] **Step 4: `src/test/setup.js` 작성**

```js
import '@testing-library/jest-dom'
```

- [ ] **Step 5: `package.json` scripts에 test 추가**

`"scripts"` 블록을 아래로 만든다(기존 dev/build/lint/preview 유지):
```json
{
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "test": "vitest",
  "test:run": "vitest run"
}
```

- [ ] **Step 6: 하네스 스모크 테스트 작성**

`src/test/smoke.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react'

describe('test harness', () => {
  it('renders a React element into jsdom', () => {
    render(<p>안녕하세요</p>)
    expect(screen.getByText('안녕하세요')).toBeInTheDocument()
  })
})
```

- [ ] **Step 7: 테스트 실행 → 통과 확인**

Run: `npx vitest run src/test/smoke.test.jsx`
Expected: 1 passed.

- [ ] **Step 8: 커밋 (해당 파일만 스테이징)**

```bash
git add package.json package-lock.json vitest.config.js src/test/setup.js src/test/smoke.test.jsx
git commit -m "chore: vitest + testing-library 테스트 인프라 도입"
```

---

## Task 2: 디자인 토큰 단일 소스 + tailwind 등록

**Files:**
- Create: `src/styles/tokens.js`, `src/styles/tokens.test.js`
- Modify: `tailwind.config.js`

**Interfaces:**
- Produces: `TYPE`(display/title/heading/body/caption/micro px 정수), `COLORS`(navyHover 포함), `TOUCH_MIN=44`. Tailwind에 `text-{display..micro}` 유틸 + `navy-hover` 색 등록.

- [ ] **Step 1: 실패 테스트 작성**

`src/styles/tokens.test.js`:
```js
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
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/styles/tokens.test.js`
Expected: FAIL (`Cannot find module './tokens'`).

- [ ] **Step 3: `src/styles/tokens.js` 작성**

```js
// roulin.ai MVP 디자인 토큰의 단일 소스. tailwind.config.js와 kit 컴포넌트가 함께 참조한다.
// (index.css의 :root 토큰과 같은 값 — 여기서 어긋나면 안 된다.)
export const TYPE = {
  display: 34, // 히어로(런처)
  title: 28,   // 모듈 인트로 제목
  heading: 20, // 결과·소제목
  body: 15,    // 본문·설명
  caption: 13, // 보조·힌트(모바일 하한)
  micro: 12,   // 라벨·eyebrow
}

export const COLORS = {
  cream: '#F5F3EB',
  creamSoft: '#FBFAF4',
  navy: '#112338',
  navyHover: '#0c1a2b', // 기존 hover:bg-[#0c1a2b] 99곳을 대체할 토큰
  ink: '#3A3733',
  gray: '#6E6A60',
  graySoft: '#A8A294',
  amber: '#E0A33E',
  amberSoft: '#F3E7CC',
  line: '#E7E2D5',
}

export const TOUCH_MIN = 44 // px, 최소 터치 타깃
```

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/styles/tokens.test.js`
Expected: 3 passed.

- [ ] **Step 5: `tailwind.config.js`에 fontSize 스케일 + navy-hover 등록**

파일 상단에 import를 추가:
```js
import { TYPE } from './src/styles/tokens.js'
```
`theme.extend` 안에 `fontSize` 키를 추가하고, `colors`에 `'navy-hover'` 한 줄을 추가한다(기존 colors/animation/keyframes/fontFamily는 그대로 둔다):
```js
      fontSize: {
        display: [`${TYPE.display}px`, { lineHeight: '1.2' }],
        title:   [`${TYPE.title}px`,   { lineHeight: '1.3' }],
        heading: [`${TYPE.heading}px`, { lineHeight: '1.4' }],
        body:    [`${TYPE.body}px`,    { lineHeight: '1.7' }],
        caption: [`${TYPE.caption}px`, { lineHeight: '1.6' }],
        micro:   [`${TYPE.micro}px`,   { lineHeight: '1.5' }],
      },
```
`colors` 블록 안에 추가:
```js
        'navy-hover': '#0c1a2b',
```

- [ ] **Step 6: 빌드로 기존 무영향 확인**

Run: `npm run build`
Expected: exit 0(타입 스케일은 `extend`라 기존 `text-lg`/`text-[NNpx]` 유틸 그대로 유지 → 모듈 무변경).

- [ ] **Step 7: 커밋**

```bash
git add src/styles/tokens.js src/styles/tokens.test.js tailwind.config.js
git commit -m "feat: 디자인 토큰 단일소스 + tailwind 타입스케일/navy-hover"
```

---

## Task 3: Button 프리미티브 (Primary/Secondary/Choice) + cn 유틸

**Files:**
- Create: `src/lib/cn.js`, `src/components/kit/Button.jsx`, `src/components/kit/Button.test.jsx`

**Interfaces:**
- Consumes: 없음(Tailwind 유틸만).
- Produces:
  - `cn(...args): string` — falsy 제거 후 공백 조인.
  - `PrimaryButton({ children, dark?, className?, ...buttonProps })`
  - `SecondaryButton({ children, dark?, className?, ...buttonProps })`
  - `Choice({ children, selected?, className?, ...buttonProps })`

- [ ] **Step 1: 실패 테스트 작성**

`src/components/kit/Button.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { PrimaryButton, SecondaryButton, Choice } from './Button'

describe('PrimaryButton', () => {
  it('라벨을 렌더하고 클릭을 전달한다', () => {
    const onClick = vi.fn()
    render(<PrimaryButton onClick={onClick}>시작하기</PrimaryButton>)
    const btn = screen.getByRole('button', { name: '시작하기' })
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledOnce()
  })
  it('44px 최소 터치 타깃과 navy 배경 클래스를 가진다', () => {
    render(<PrimaryButton>시작</PrimaryButton>)
    const c = screen.getByRole('button').className
    expect(c).toContain('min-h-[44px]')
    expect(c).toContain('bg-navy')
    expect(c).toContain('hover:bg-navy-hover')
  })
  it('dark일 때 밝은 대비 배경으로 바뀐다', () => {
    render(<PrimaryButton dark>시작</PrimaryButton>)
    expect(screen.getByRole('button').className).toContain('bg-white/90')
  })
  it('disabled를 전달한다', () => {
    render(<PrimaryButton disabled>시작</PrimaryButton>)
    expect(screen.getByRole('button')).toBeDisabled()
  })
})

describe('Choice', () => {
  it('selected면 navy 반전 스타일', () => {
    render(<Choice selected>비슷해요</Choice>)
    expect(screen.getByRole('button').className).toContain('bg-navy')
  })
})

describe('SecondaryButton', () => {
  it('보더 스타일과 44px 타깃', () => {
    render(<SecondaryButton>아니요</SecondaryButton>)
    const c = screen.getByRole('button').className
    expect(c).toContain('border')
    expect(c).toContain('min-h-[44px]')
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/kit/Button.test.jsx`
Expected: FAIL (`Cannot find module './Button'`).

- [ ] **Step 3: `src/lib/cn.js` 작성**

```js
// falsy를 걸러 className을 공백으로 잇는 최소 유틸.
export function cn(...args) {
  return args.filter(Boolean).join(' ')
}
```

- [ ] **Step 4: `src/components/kit/Button.jsx` 작성**

```jsx
import { cn } from '../../lib/cn'

// 공통 pill 버튼. primary=네이비(라이트)/밝은 대비(다크), secondary=보더, choice=선택 반전.
// 모든 버튼은 min-h-[44px]로 모바일 터치 타깃을 보장한다.
export function PrimaryButton({ children, dark = false, className = '', ...props }) {
  return (
    <button
      className={cn(
        'w-full min-h-[44px] py-4 rounded-full text-body transition active:scale-[0.98]',
        dark ? 'bg-white/90 text-navy hover:bg-white' : 'bg-navy text-white hover:bg-navy-hover',
        'disabled:bg-line disabled:text-r-gray-soft disabled:cursor-not-allowed disabled:active:scale-100',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, dark = false, className = '', ...props }) {
  return (
    <button
      className={cn(
        'w-full min-h-[44px] py-3.5 rounded-full text-body border transition active:scale-[0.98]',
        dark ? 'border-white/25 text-white/85 hover:border-white/50' : 'bg-white text-ink border-line hover:border-[#DCD5C4]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Choice({ children, selected = false, className = '', ...props }) {
  return (
    <button
      className={cn(
        'w-full min-h-[44px] py-4 rounded-full text-body border transition',
        selected ? 'bg-navy text-white border-navy' : 'bg-white text-ink border-line hover:border-[#DCD5C4]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
```

- [ ] **Step 5: 통과 확인**

Run: `npx vitest run src/components/kit/Button.test.jsx`
Expected: all passed.

- [ ] **Step 6: 커밋**

```bash
git add src/lib/cn.js src/components/kit/Button.jsx src/components/kit/Button.test.jsx
git commit -m "feat(kit): Button 프리미티브(Primary/Secondary/Choice) + cn"
```

---

## Task 4: TextField / TextArea 프리미티브

**Files:**
- Create: `src/components/kit/TextField.jsx`, `src/components/kit/TextField.test.jsx`

**Interfaces:**
- Consumes: `cn`(Task 3).
- Produces:
  - `TextField({ className?, ...inputProps })` — 표준 rounded-2xl 입력.
  - `TextArea({ rows?, className?, ...textareaProps })` — 표준 textarea.

> 주의(레포 포커스 버그 규약): 입력을 쓰는 단계 컴포넌트는 부모 본문 안에서 정의하지 말 것. `TextField`/`TextArea`는 모듈 스코프이므로 안전하다.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/kit/TextField.test.jsx`:
```jsx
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
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/kit/TextField.test.jsx`
Expected: FAIL (module not found).

- [ ] **Step 3: `src/components/kit/TextField.jsx` 작성**

```jsx
import { cn } from '../../lib/cn'

const base =
  'w-full rounded-2xl border border-line bg-white px-5 py-4 text-ink text-body outline-none focus:border-[#DCD5C4] placeholder-r-gray-soft transition'

export function TextField({ className = '', ...props }) {
  return <input className={cn(base, className)} {...props} />
}

export function TextArea({ rows = 3, className = '', ...props }) {
  return <textarea rows={rows} className={cn(base, 'resize-none leading-relaxed', className)} {...props} />
}
```

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/components/kit/TextField.test.jsx`
Expected: all passed.

- [ ] **Step 5: 커밋**

```bash
git add src/components/kit/TextField.jsx src/components/kit/TextField.test.jsx
git commit -m "feat(kit): TextField/TextArea 프리미티브(inputCls 통합)"
```

---

## Task 5: DurationChips 프리미티브

**Files:**
- Create: `src/components/kit/DurationChips.jsx`, `src/components/kit/DurationChips.test.jsx`

**Interfaces:**
- Consumes: `cn`(Task 3).
- Produces: `DurationChips({ options, value, onChange, className? })`
  - `options: Array<{ value: string|number, label: string, sub?: string }>`

- [ ] **Step 1: 실패 테스트 작성**

`src/components/kit/DurationChips.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { DurationChips } from './DurationChips'

const opts = [
  { value: 60, label: '1분' },
  { value: 180, label: '3분', sub: '권장' },
]

describe('DurationChips', () => {
  it('모든 옵션을 렌더한다', () => {
    render(<DurationChips options={opts} value={60} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: /1분/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /3분/ })).toBeInTheDocument()
  })
  it('클릭 시 해당 value로 onChange를 부른다', () => {
    const onChange = vi.fn()
    render(<DurationChips options={opts} value={60} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /3분/ }))
    expect(onChange).toHaveBeenCalledWith(180)
  })
  it('선택된 칩은 navy 반전, 칩은 44px 최소 타깃', () => {
    render(<DurationChips options={opts} value={60} onChange={() => {}} />)
    const selected = screen.getByRole('button', { name: /1분/ })
    expect(selected.className).toContain('bg-navy')
    expect(selected.className).toContain('min-h-[44px]')
    expect(selected.className).toContain('min-w-[44px]')
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/kit/DurationChips.test.jsx`
Expected: FAIL (module not found).

- [ ] **Step 3: `src/components/kit/DurationChips.jsx` 작성**

```jsx
import { cn } from '../../lib/cn'

// 기간/강도 선택 칩. 흰 pill / 선택 시 navy 반전. label 아래 sub(작은 설명) 선택.
export function DurationChips({ options, value, onChange, className = '' }) {
  return (
    <div className={cn('flex gap-2 justify-center flex-wrap', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-[44px] min-w-[44px] px-4 py-2.5 rounded-2xl border text-body transition',
            value === o.value ? 'bg-navy text-white border-navy' : 'bg-white text-ink border-line hover:border-[#DCD5C4]',
          )}
        >
          <span>{o.label}</span>
          {o.sub && <span className="block text-micro text-r-gray-soft mt-0.5">{o.sub}</span>}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/components/kit/DurationChips.test.jsx`
Expected: all passed.

- [ ] **Step 5: 커밋**

```bash
git add src/components/kit/DurationChips.jsx src/components/kit/DurationChips.test.jsx
git commit -m "feat(kit): DurationChips 프리미티브(칩 스타일/터치타깃 통일)"
```

---

## Task 6: StepScene를 kit으로 이동 (기존 5개 사용처 무변경)

**Files:**
- Create: `src/components/kit/StepScene.jsx` (기존 `src/components/StepScene.jsx` 본체 그대로 이동)
- Modify: `src/components/StepScene.jsx` → 재export shim
- Create: `src/components/kit/StepScene.test.jsx`

**Interfaces:**
- Produces: `StepScene`(default) + named `StepIcon`. 기존 import 경로 `'../components/StepScene'`는 shim으로 유지된다.

> 목표: 파일 위치만 kit으로 옮기고 **출력은 바이트 동일**하게 유지(기존 5개 모듈 화면 무변경).

- [ ] **Step 1: 실패 테스트 작성**

`src/components/kit/StepScene.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react'
import StepScene from './StepScene'

describe('StepScene', () => {
  it('질문과 라벨을 렌더한다', () => {
    render(<StepScene total={3} index={0} icon="person" label="1단계" question="어떤 걱정이 있나요?" />)
    expect(screen.getByText('어떤 걱정이 있나요?')).toBeInTheDocument()
    expect(screen.getByText('1단계')).toBeInTheDocument()
  })
  it('total 개수만큼 진행 점을 그린다', () => {
    const { container } = render(<StepScene total={4} index={1} icon="person" question="q" />)
    // 진행 점은 상단 flex 컨테이너의 span들
    const dots = container.querySelectorAll('span.rounded-full')
    expect(dots.length).toBe(4)
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/kit/StepScene.test.jsx`
Expected: FAIL (`Cannot find module './StepScene'`).

- [ ] **Step 3: 본체 이동**

`src/components/StepScene.jsx`의 **현재 내용 전체**를 `src/components/kit/StepScene.jsx`로 복사한다(내용 변경 없음).

- [ ] **Step 4: 기존 경로를 shim으로 교체**

`src/components/StepScene.jsx`의 내용을 아래로 **전면 교체**:
```jsx
// 이동됨: 본체는 kit/StepScene. 기존 import 경로 호환을 위한 재export.
export { default, StepIcon } from './kit/StepScene'
```

- [ ] **Step 5: 통과 확인 + 기존 사용처 무변경 확인**

Run: `npx vitest run src/components/kit/StepScene.test.jsx`
Expected: 2 passed.

Run: `npm run build`
Expected: exit 0 (기존 5개 import 경로가 shim으로 그대로 해석됨).

- [ ] **Step 6: 커밋**

```bash
git add src/components/kit/StepScene.jsx src/components/StepScene.jsx src/components/kit/StepScene.test.jsx
git commit -m "refactor(kit): StepScene를 kit으로 이동 + 재export shim(무변경)"
```

---

## Task 7: ModuleIntro 프리미티브

**Files:**
- Create: `src/components/kit/ModuleIntro.jsx`, `src/components/kit/ModuleIntro.test.jsx`

**Interfaces:**
- Consumes: `PrimaryButton`(Task 3), `cn`(Task 3).
- Produces: `ModuleIntro({ title, desc?, art?, cta?, onStart, dark? })`
  - 제목(text-title)·앰버 디바이더·art 슬롯·설명(text-body)·CTA. 세이프에어리어 상/하 패딩 내장. `cta` 기본값 `'시작하기'`.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/kit/ModuleIntro.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { ModuleIntro } from './ModuleIntro'

describe('ModuleIntro', () => {
  it('제목·설명·기본 CTA를 렌더한다', () => {
    render(<ModuleIntro title="걱정 나무" desc="함께 살펴볼게요" onStart={() => {}} />)
    expect(screen.getByText('걱정 나무')).toBeInTheDocument()
    expect(screen.getByText('함께 살펴볼게요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '시작하기' })).toBeInTheDocument()
  })
  it('CTA 클릭 시 onStart를 부른다', () => {
    const onStart = vi.fn()
    render(<ModuleIntro title="t" onStart={onStart} cta="시작할게요" />)
    fireEvent.click(screen.getByRole('button', { name: '시작할게요' }))
    expect(onStart).toHaveBeenCalledOnce()
  })
  it('art 노드를 슬롯에 렌더한다', () => {
    render(<ModuleIntro title="t" onStart={() => {}} art={<div data-testid="gem" />} />)
    expect(screen.getByTestId('gem')).toBeInTheDocument()
  })
  it('제목은 text-title 토큰을 쓴다', () => {
    render(<ModuleIntro title="제목" onStart={() => {}} />)
    expect(screen.getByText('제목').className).toContain('text-title')
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/kit/ModuleIntro.test.jsx`
Expected: FAIL (module not found).

- [ ] **Step 3: `src/components/kit/ModuleIntro.jsx` 작성**

```jsx
import { cn } from '../../lib/cn'
import { PrimaryButton } from './Button'

// 표준 모듈 인트로: 제목 + 앰버 디바이더 + (art) + 설명 + CTA.
// ModuleFrame 안에서 렌더되는 것을 전제(상단 소리/나가기 버튼은 ModuleFrame가 제공).
// 세이프에어리어 상/하 패딩으로 노치·홈 인디케이터를 피한다.
export function ModuleIntro({ title, desc, art, cta = '시작하기', onStart, dark = false }) {
  return (
    <div
      className={cn(
        'min-h-screen flex flex-col items-center justify-center px-6',
        'pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]',
        dark ? '' : 'bg-cream',
      )}
    >
      <div className="max-w-md w-full text-center animate-fade-up">
        <h1 className={cn('font-serif text-title', dark ? 'text-white' : 'text-navy')} style={{ fontWeight: 600 }}>
          {title}
        </h1>
        <div className="w-8 h-px bg-amber/60 mx-auto my-3" />
        {art && <div className="my-6 flex justify-center">{art}</div>}
        {desc && (
          <p className={cn('text-body font-light leading-relaxed mb-10', dark ? 'text-white/70' : 'text-r-gray')}>
            {desc}
          </p>
        )}
        <PrimaryButton dark={dark} onClick={onStart}>{cta}</PrimaryButton>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/components/kit/ModuleIntro.test.jsx`
Expected: all passed.

- [ ] **Step 5: 커밋**

```bash
git add src/components/kit/ModuleIntro.jsx src/components/kit/ModuleIntro.test.jsx
git commit -m "feat(kit): ModuleIntro 표준 인트로(세이프에어리어·타입토큰 내장)"
```

---

## Task 8: ResultCard 프리미티브 + kit barrel

**Files:**
- Create: `src/components/kit/ResultCard.jsx`, `src/components/kit/ResultCard.test.jsx`, `src/components/kit/index.js`

**Interfaces:**
- Consumes: 없음.
- Produces:
  - `ResultCard({ title, line?, children? })` — 결과 화면 표준(heading 제목 + 보조 라인 + children).
  - `src/components/kit/index.js` barrel: `PrimaryButton, SecondaryButton, Choice, TextField, TextArea, DurationChips, StepScene, StepIcon, ModuleIntro, ResultCard`.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/kit/ResultCard.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react'
import { ResultCard } from './ResultCard'

describe('ResultCard', () => {
  it('제목과 라인을 렌더하고 children을 담는다', () => {
    render(
      <ResultCard title="지금 손이 닿는 가지" line="오늘 한 걸음이면 돼요.">
        <span data-testid="extra">추가</span>
      </ResultCard>,
    )
    expect(screen.getByText('지금 손이 닿는 가지')).toBeInTheDocument()
    expect(screen.getByText('오늘 한 걸음이면 돼요.')).toBeInTheDocument()
    expect(screen.getByTestId('extra')).toBeInTheDocument()
  })
  it('제목은 heading 토큰을 쓴다', () => {
    render(<ResultCard title="제목" />)
    expect(screen.getByText('제목').className).toContain('text-heading')
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/kit/ResultCard.test.jsx`
Expected: FAIL (module not found).

- [ ] **Step 3: `src/components/kit/ResultCard.jsx` 작성**

```jsx
// 모듈 결과/마무리 화면 표준: heading 제목 + 보조 라인 + children(강조·CTA 등).
export function ResultCard({ title, line, children }) {
  return (
    <div className="max-w-md w-full flex flex-col items-center text-center animate-fade-in">
      <h2 className="font-serif text-heading text-navy" style={{ fontWeight: 600 }}>{title}</h2>
      {line && <p className="text-caption text-r-gray leading-relaxed mt-1.5">{line}</p>}
      {children}
    </div>
  )
}
```

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/components/kit/ResultCard.test.jsx`
Expected: all passed.

- [ ] **Step 5: barrel `src/components/kit/index.js` 작성**

```js
export { PrimaryButton, SecondaryButton, Choice } from './Button'
export { TextField, TextArea } from './TextField'
export { DurationChips } from './DurationChips'
export { default as StepScene, StepIcon } from './StepScene'
export { ModuleIntro } from './ModuleIntro'
export { ResultCard } from './ResultCard'
```

- [ ] **Step 6: barrel 스모크 테스트 + 전체 kit 테스트 통과**

`src/components/kit/index.test.js` 생성:
```js
import * as kit from './index'

it('kit barrel이 모든 프리미티브를 노출한다', () => {
  for (const name of ['PrimaryButton','SecondaryButton','Choice','TextField','TextArea','DurationChips','StepScene','StepIcon','ModuleIntro','ResultCard']) {
    expect(kit[name]).toBeTypeOf('function')
  }
})
```
Run: `npx vitest run src/components/kit`
Expected: 모든 kit 테스트 통과.

- [ ] **Step 7: 커밋**

```bash
git add src/components/kit/ResultCard.jsx src/components/kit/ResultCard.test.jsx src/components/kit/index.js src/components/kit/index.test.js
git commit -m "feat(kit): ResultCard + kit barrel"
```

---

## Task 9: dev 전용 kit 갤러리 + 최종 회귀

**Files:**
- Create: `kit.html`, `src/kit/gallery.jsx`

**Interfaces:**
- Consumes: `src/components/kit/index.js` 전체.
- Produces: `http://127.0.0.1:5175/care/app/kit.html`에서 모든 프리미티브를 라이트/다크로 눈으로 확인. (프로덕션 `vite build` 입력에 포함하지 않아 번들 무영향.)

- [ ] **Step 1: `kit.html` 작성 (루트)**

```html
<!doctype html>
<html lang="ko">
  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>kit gallery</title></head>
  <body>
    <div id="kit-root"></div>
    <script type="module" src="/src/kit/gallery.jsx"></script>
  </body>
</html>
```

- [ ] **Step 2: `src/kit/gallery.jsx` 작성**

```jsx
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import {
  PrimaryButton, SecondaryButton, Choice, TextField, TextArea,
  DurationChips, StepScene, ModuleIntro, ResultCard,
} from '../components/kit'

function Section({ title, dark = false, children }) {
  return (
    <section className={dark ? 'p-6 bg-navy' : 'p-6 bg-cream'}>
      <p className={`text-micro mb-3 ${dark ? 'text-white/60' : 'text-r-gray-soft'}`}>{title}</p>
      <div className="max-w-md mx-auto space-y-3">{children}</div>
    </section>
  )
}

function Gallery() {
  const [chip, setChip] = useState(60)
  const [sel, setSel] = useState('same')
  return (
    <div>
      <Section title="버튼 (라이트)">
        <PrimaryButton>시작하기</PrimaryButton>
        <SecondaryButton>아니요, 지금은 어려워요</SecondaryButton>
        <PrimaryButton disabled>비활성</PrimaryButton>
        <Choice selected={sel === 'better'} onClick={() => setSel('better')}>조금 나아졌어요</Choice>
        <Choice selected={sel === 'same'} onClick={() => setSel('same')}>비슷해요</Choice>
      </Section>
      <Section title="버튼 (다크)" dark>
        <PrimaryButton dark>시작하기</PrimaryButton>
        <SecondaryButton dark>건너뛰기</SecondaryButton>
      </Section>
      <Section title="입력">
        <TextField placeholder="떠오르는 걱정 하나를 적어주세요" />
        <TextArea placeholder="다 꺼내 적어보세요" />
      </Section>
      <Section title="기간 칩">
        <DurationChips
          options={[{ value: 60, label: '1분' }, { value: 180, label: '3분', sub: '권장' }, { value: 300, label: '5분' }]}
          value={chip}
          onChange={setChip}
        />
      </Section>
      <Section title="StepScene">
        <StepScene total={3} index={1} icon="people" label="2단계" question="그 사람 자리에 서 보면 어떤가요?" hint="정답은 없어요" />
      </Section>
      <Section title="ResultCard">
        <ResultCard title="지금 손이 닿는 가지" line="오늘 한 걸음이면 돼요." />
      </Section>
      <ModuleIntro title="걱정 나무" desc={'걱정을 나무에 걸어두고,\n어디에 둘지 함께 살펴볼게요.'} onStart={() => {}} />
    </div>
  )
}

createRoot(document.getElementById('kit-root')).render(<StrictMode><Gallery /></StrictMode>)
```

- [ ] **Step 3: 갤러리 시각 확인 (dev)**

Run: `npm run dev`(별도 터미널) 후 브라우저에서 `http://127.0.0.1:5175/care/app/kit.html` 접속.
Expected: 버튼(라이트/다크·비활성)·입력·칩·StepScene·ResultCard·ModuleIntro가 모두 roulin 톤으로 렌더. 다크 버튼이 저대비가 아님(밝은 pill). 콘솔 에러 0.

- [ ] **Step 4: lint + build (프로덕션 번들 무영향 확인)**

Run: `npm run lint`
Expected: 0 error.

Run: `npm run build`
Expected: exit 0. `dist/`에 `kit.html`이 **포함되지 않음**(기본 빌드 입력은 `index.html`뿐 → 갤러리는 dev 전용).

- [ ] **Step 5: 타입 스케일 유틸 생성 확인**

Run: `grep -R "text-title" dist/assets/*.css`
Expected: `.text-title{font-size:28px;...}` 매치(ModuleIntro가 `src/`에서 사용 → Tailwind가 유틸 생성).

- [ ] **Step 6: 기존 모듈 무변경 확인**

Run: `git status --short src/modules src/App.jsx src/content/sections.js src/components/ModuleFrame.jsx src/components/EndRating.jsx`
Expected: **아무 것도 출력되지 않음**(mom WIP의 App.jsx/sections.js는 이 브랜치에서도 여전히 미스테이징이지만, 이번 태스크들이 새로 수정하지 않았음을 확인 — mom WIP 라인만 남고 kit 관련 변경 없음).

- [ ] **Step 7: 전체 테스트 최종 통과**

Run: `npm run test:run`
Expected: 모든 테스트 파일 통과.

- [ ] **Step 8: 커밋**

```bash
git add kit.html src/kit/gallery.jsx
git commit -m "chore(kit): dev 전용 kit 갤러리(kit.html) + Tier0 회귀 확인"
```

---

## Self-Review

**Spec coverage(설계 문서 §3 기준):**
- §3.1 타입 스케일 6단계 → Task 2 ✅ / `navy-hover` 토큰 → Task 2 ✅ / 간격 리듬 → ModuleIntro의 `my-3`·`mb-10` 기본값에 반영(Task 7) ✅
- §3.2 프리미티브: ModuleIntro(T7)·Button 3종(T3)·TextField/TextArea(T4)·DurationChips(T5)·StepScene 승격(T6)·ResultCard(T8) ✅ / `src/components/kit/` 위치 ✅
- §3.3 아키타입 원칙 → **문서상 원칙**이며 실제 재분류는 Tier 3(코드 아님). Tier 0에선 ModuleIntro/버튼이 `dark` prop으로 두 언어를 모두 지원하도록만 준비 ✅
- §3.4 모바일: 44px 터치(모든 버튼/칩) ✅ / 세이프에어리어(ModuleIntro) ✅ / 폰트 하한 caption(13) 토큰 ✅ / 다크 CTA 대비(PrimaryButton dark) ✅
- "기존 모듈 무변경" → StepScene shim(T6) + Task 9 Step 6 확인 ✅
- Storybook 대체 → dev 갤러리(T9) ✅

**Placeholder scan:** 모든 코드 스텝에 실제 코드/명령/기대출력 포함, "TBD/적절히 처리" 없음. ✅

**Type consistency:** `cn`(T3)·`PrimaryButton`(T3)을 T7 ModuleIntro가 동일 시그니처로 소비. `StepScene` default + `StepIcon` named가 T6·T8 barrel에서 일치. `DurationChips(options,value,onChange)` T5↔갤러리(T9) 일치. ✅

**범위 밖(이번 계획 제외, 후속 Tier):** 기존 60개 모듈의 kit 마이그레이션(Tier 2), 이탈/버그 교정(Tier 1: stop·finger·braindump·ambient·balloon), 아키타입 재분류(Tier 3), ModuleFrame 세이프에어리어 전수 적용(Tier 4).
