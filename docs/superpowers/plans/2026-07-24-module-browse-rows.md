# 돌봄모듈 가로 행 브라우즈 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 런처의 2단계 카테고리 브라우즈를 넷플릭스식 8개 가로 스크롤 행(섹션 제목 + 세로 포스터 카드)으로 교체.

**Architecture:** 신규 `moduleGem`(id→젬), `ModuleCard`(포스터), `CategoryRow`(가로 스트립)를 만들고, `App.jsx`의 `Launcher`에서 `SECTIONS.map(<CategoryRow>)`로 조립. 진입은 기존 `setActiveModule(id)` 그대로. 상단 요소·`?module=` 딥링크·추천 시트·`CareTrail` 무변경.

**Tech Stack:** React 19, Vite, Tailwind 3, vitest + @testing-library/react. kit `Gem`(feat/tier2에서 도입).

## Global Constraints

- **브랜치:** `feat/tier2-intro-migration`에서 파생한 `feat/module-browse`.
- **mom WIP 보호:** working tree에 mom 미커밋(`src/App.jsx`, `src/content/sections.js`, `src/modules/MomComfort.jsx`, `src/content/momComfort.json`)이 있다. **`git add -A` 금지** — 태스크가 만든/고친 파일만 개별 `git add`. `src/App.jsx`는 이 계획도 수정하므로, 커밋 시 **의도한 변경만** 담겼는지 `git diff --staged`로 확인.
- **젬 틴트 = 섹션 색**(`sections.js`의 `SECTIONS[].color.edge`, `sectionOf(id)`로 도출). **모티프 = 모듈별**(`MODULE_MOTIF` 맵). Tier 2에서 인트로에 배정한 22개 모티프는 그대로 재사용.
- **진입 동작 무변경:** 카드 탭 → `onPick(id)` → 기존 `setActiveModule(id)`. 2단계(`openSection`)만 제거.
- **카피 무변경:** 섹션 제목은 `SECTIONS[].title` 그대로. 모듈 제목은 `MODULES[].title` 그대로.
- **모바일:** 카드 터치 `min-h-[44px]`+, 375px 가로 스크롤 동작·세로 무넘침.
- **검증:** npm. 매 태스크 `npx vitest run <파일>` + 마지막 `npm run build`·`npm run test:run`·`npx eslint <신규파일>` 그린.

---

## File Structure

| 파일 | 책임 |
|---|---|
| `src/content/moduleGem.js` (생성) | `MODULE_MOTIF`(id→motif) + `gemFor(id)`→{motif,tint(섹션색)} |
| `src/components/ModuleCard.jsx` (생성) | 세로 포스터 카드(젬+제목+onClick) |
| `src/components/CategoryRow.jsx` (생성) | 섹션 제목 + 가로 스크롤 카드 스트립 |
| `src/index.css` (수정, 소) | `.row-scroll` 스크롤바 숨김 유틸 |
| `src/App.jsx` (수정) | `Launcher`의 `openSection` 2단계 블록 → `CategoryRow` 8개 |

---

## Task 1: moduleGem 맵

**Files:**
- Create: `src/content/moduleGem.js`, `src/content/moduleGem.test.js`

**Interfaces:**
- Consumes: `sectionOf`(`src/content/sections.js` — 기존 export).
- Produces: `MODULE_MOTIF`(객체 id→motif 문자열), `gemFor(id)`→`{ motif: string, tint: string }`.

- [ ] **Step 1: 브랜치 생성**

```bash
cd roulin-modules
git checkout feat/tier2-intro-migration
git checkout -b feat/module-browse
git branch --show-current   # feat/module-browse
```

- [ ] **Step 2: 실패 테스트 작성**

`src/content/moduleGem.test.js`:
```js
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
```

- [ ] **Step 3: 실패 확인**

Run: `npx vitest run src/content/moduleGem.test.js`
Expected: FAIL (`Cannot find module './moduleGem'`).

- [ ] **Step 4: `src/content/moduleGem.js` 작성**

```js
import { sectionOf } from './sections'

// 모듈 카드 젬의 모티프(모양). 틴트는 섹션 색(gemFor에서 도출).
// Tier 2 인트로에 배정한 모티프는 그대로 재사용, 나머지도 전원 배정.
// 같은 섹션 안에서 인접 카드가 같은 모티프가 되지 않게 배치.
export const MODULE_MOTIF = {
  // 가라앉히기
  mood: 'drop', breathing: 'orb', balloon: 'heart', finger: 'spark', present: 'orb',
  grounding: 'star', compassion: 'heart', sound: 'wave', sand: 'stone', bubble: 'drop',
  leaf: 'leaf', drinking: 'moon', butterfly: 'heart', worry: 'cloud', goodthings: 'star', stop: 'spark',
  // 생각 정리 · 행동
  braindump: 'cloud', worrytree: 'leaf', balance: 'stone', woop: 'star', intention: 'ring', smalleststep: 'sprout',
  // 관계 · 가치 · 하루
  relationlens: 'ring', savoring: 'spark', compass: 'star', dayclose: 'moon', bodyrelease: 'wave', vault: 'stone',
  // 리추얼 · 기분 전환
  comfortdraw: 'spark', mom: 'heart', fortune: 'star', capsule: 'orb', music: 'wave',
  bodywake: 'sprout', morningsong: 'spark', kindness: 'heart', stamp: 'star', reset: 'ring',
  // 집중이 안 될 때
  focuslaunch: 'spark', grow: 'sprout', parking: 'stone', follow: 'orb', catch: 'spark',
  order: 'ring', memory: 'cloud', still: 'orb', together: 'heart', ambient: 'cloud', wave: 'wave',
  // 잠이 안 올 때
  starcount: 'star', winddown: 'moon', bodyscan: 'cloud',
  // 화가 날 때
  smash: 'spark', plates: 'star', cooldown: 'drop', nameanger: 'cloud',
  // 그냥 재밌는 것
  tinymission: 'star', whimsy: 'cloud', squishtoy: 'orb', clean: 'sprout', earclean: 'drop',
}

const FALLBACK = { motif: 'orb', tint: '#A8A294' }

export function gemFor(id) {
  const s = sectionOf(id)
  const motif = MODULE_MOTIF[id]
  if (!s || !motif) return FALLBACK
  return { motif, tint: s.color.edge }
}
```

- [ ] **Step 5: 통과 확인**

Run: `npx vitest run src/content/moduleGem.test.js`
Expected: 4 passed.

- [ ] **Step 6: 커밋**

```bash
git add src/content/moduleGem.js src/content/moduleGem.test.js
git commit -m "feat(browse): moduleGem 맵(모듈별 모티프 + 섹션색 틴트)"
```

---

## Task 2: ModuleCard (세로 포스터 카드)

**Files:**
- Create: `src/components/ModuleCard.jsx`, `src/components/ModuleCard.test.jsx`

**Interfaces:**
- Consumes: `gemFor`(Task 1), kit `Gem`(`../components/kit`).
- Produces: `ModuleCard({ id, title, onPick })` — 포스터 카드. 클릭 시 `onPick(id)`.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/ModuleCard.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { ModuleCard } from './ModuleCard'

describe('ModuleCard', () => {
  it('제목과 젬(svg)을 렌더한다', () => {
    const { container } = render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)
    expect(screen.getByText('지금 마음 온도')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeInTheDocument()
  })
  it('클릭하면 onPick(id) 호출', () => {
    const onPick = vi.fn()
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={onPick} />)
    fireEvent.click(screen.getByRole('button', { name: /지금 마음 온도/ }))
    expect(onPick).toHaveBeenCalledWith('mood')
  })
  it('44px 터치 타깃', () => {
    render(<ModuleCard id="mood" title="지금 마음 온도" onPick={() => {}} />)
    expect(screen.getByRole('button').className).toContain('min-h-[44px]')
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/ModuleCard.test.jsx`
Expected: FAIL (module not found).

- [ ] **Step 3: `src/components/ModuleCard.jsx` 작성**

```jsx
import { Gem } from '../components/kit'
import { gemFor } from '../content/moduleGem'

// 가로 행의 세로 포스터 카드 — 젬(위) + 제목(아래). 탭하면 onPick(id).
export function ModuleCard({ id, title, onPick }) {
  const { motif, tint } = gemFor(id)
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      className="shrink-0 w-[118px] min-h-[44px] bg-white border border-line rounded-[14px] px-2.5 py-4 flex flex-col items-center gap-2.5 text-center transition hover:border-[#DCD5C4] active:scale-[0.98]"
      style={{ scrollSnapAlign: 'start' }}
    >
      <Gem motif={motif} tint={tint} size={52} />
      <span className="text-[13px] text-navy leading-tight" style={{ fontWeight: 500 }}>{title}</span>
    </button>
  )
}
```

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/components/ModuleCard.test.jsx`
Expected: 3 passed.

- [ ] **Step 5: 커밋**

```bash
git add src/components/ModuleCard.jsx src/components/ModuleCard.test.jsx
git commit -m "feat(browse): ModuleCard 포스터 카드"
```

---

## Task 3: CategoryRow (가로 스크롤 행)

**Files:**
- Create: `src/components/CategoryRow.jsx`, `src/components/CategoryRow.test.jsx`
- Modify: `src/index.css` (스크롤바 숨김 유틸 `.row-scroll`)

**Interfaces:**
- Consumes: `ModuleCard`(Task 2).
- Produces: `CategoryRow({ section, modules, onPick })`
  - `section`: `{ title, ids }` (SECTIONS 항목). `modules`: `MODULES` 배열(`{id,title,...}`). 존재하는 id만 카드로.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/CategoryRow.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { CategoryRow } from './CategoryRow'

const section = { title: '가라앉히기', ids: ['mood', 'breathing', 'nope'] }
const modules = [
  { id: 'mood', title: '지금 마음 온도' },
  { id: 'breathing', title: '호흡 원' },
]

describe('CategoryRow', () => {
  it('섹션 제목을 렌더한다', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByText('가라앉히기')).toBeInTheDocument()
  })
  it('존재하는 모듈만 카드로 렌더(없는 id 제외)', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByText('지금 마음 온도')).toBeInTheDocument()
    expect(screen.getByText('호흡 원')).toBeInTheDocument()
    // 카드 버튼 2개(섹션 제목은 버튼 아님)
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })
  it('카드 클릭 시 onPick(id)', () => {
    const onPick = vi.fn()
    render(<CategoryRow section={section} modules={modules} onPick={onPick} />)
    fireEvent.click(screen.getByRole('button', { name: /호흡 원/ }))
    expect(onPick).toHaveBeenCalledWith('breathing')
  })
})
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/components/CategoryRow.test.jsx`
Expected: FAIL (module not found).

- [ ] **Step 3: `.row-scroll` 유틸 추가 (`src/index.css` 맨 끝에)**

```css
/* 가로 스크롤 행 — 스크롤바 숨김(스와이프만) */
.row-scroll { scrollbar-width: none; -ms-overflow-style: none; }
.row-scroll::-webkit-scrollbar { display: none; }
```

- [ ] **Step 4: `src/components/CategoryRow.jsx` 작성**

```jsx
import { ModuleCard } from './ModuleCard'

// 섹션 제목 + 가로 스크롤 카드 스트립(넷플릭스식). 제목만(설명 없음).
export function CategoryRow({ section, modules, onPick }) {
  const byId = new Map(modules.map((m) => [m.id, m]))
  const items = section.ids.map((id) => byId.get(id)).filter(Boolean)
  if (!items.length) return null
  return (
    <section className="mb-7">
      <h3 className="text-navy text-[17px] px-6 mb-3" style={{ fontWeight: 600 }}>{section.title}</h3>
      <div
        className="row-scroll flex gap-3 overflow-x-auto px-6 pb-1"
        style={{ scrollSnapType: 'x proximity' }}
      >
        {items.map((m) => (
          <ModuleCard key={m.id} id={m.id} title={m.title} onPick={onPick} />
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: 통과 확인**

Run: `npx vitest run src/components/CategoryRow.test.jsx`
Expected: 3 passed.

- [ ] **Step 6: 커밋**

```bash
git add src/components/CategoryRow.jsx src/components/CategoryRow.test.jsx src/index.css
git commit -m "feat(browse): CategoryRow 가로 스크롤 행 + 스크롤바 숨김 유틸"
```

---

## Task 4: Launcher 통합 (2단계 → 8개 행) + 회귀

**Files:**
- Modify: `src/App.jsx` (`Launcher`: `openSection` 제거, 브라우즈 블록 교체, import 추가)

**Interfaces:**
- Consumes: `CategoryRow`(Task 3), 기존 `SECTIONS`·`MODULES`·`onPick`.

- [ ] **Step 1: import 추가**

`src/App.jsx` 상단 import 영역에 추가:
```jsx
import CategoryRow from '../components/CategoryRow'  // (아래 Step 3에서 named→default 정합 확인)
```
> 주의: `CategoryRow`는 named export다. 실제로는:
```jsx
import { CategoryRow } from './components/CategoryRow'
```
로 넣는다(App.jsx는 `src/` 바로 아래이므로 경로 `./components/...`).

- [ ] **Step 2: `openSection` 상태 제거**

`function Launcher({ onPick, onCheckIn })` 본문의 이 줄을 삭제:
```jsx
const [openSection, setOpenSection] = useState(null)
```

- [ ] **Step 3: 브라우즈 블록 교체**

`Launcher` 안에서 카테고리 2단계 블록 전체 — `{/* ── 카테고리 → 모듈 2단계 ... ── */}` 주석부터 그 아래 `<div className="max-w-md mx-auto px-6 pb-8"> ... </div>` (openSection 삼항 포함) 전체 — 를 아래로 교체:
```jsx
      {/* ── 섹션별 가로 스크롤 행(넷플릭스식) ── */}
      <div className="max-w-md mx-auto pb-8">
        <p className="eyebrow px-6 mb-4">어떤 시간이 필요하세요?</p>
        {SECTIONS.map((s) => (
          <CategoryRow key={s.key} section={s} modules={MODULES} onPick={onPick} />
        ))}
      </div>
```
> `onPick`은 `Launcher`의 prop(=`setActiveModule`). 다른 곳(히어로·TimeSlotBanner·DailyActionCard·CareTrail·푸터)은 건드리지 않는다.

- [ ] **Step 4: 빌드 + 전체 테스트**

Run: `npm run build`
Expected: exit 0.

Run: `npm run test:run`
Expected: 모든 테스트 통과(기존 + browse 신규).

- [ ] **Step 5: lint(신규/수정 파일)**

Run: `npx eslint src/content/moduleGem.js src/components/ModuleCard.jsx src/components/CategoryRow.jsx`
Expected: 0 error.

- [ ] **Step 6: mom WIP 무접촉 확인 + 커밋**

Run: `git diff --stat`
Expected: `src/App.jsx`만 이 태스크로 바뀜(브라우즈 블록·import·openSection). mom 변경분은 이미 있던 것과 동일해야 하고 새로 섞이면 안 됨.

```bash
git add src/App.jsx
git commit -m "feat(browse): Launcher 2단계 브라우즈를 8개 가로 행으로 교체"
```
> **`git add -A` 금지** — App.jsx만. (mom untracked 파일은 스테이징하지 않는다.)

- [ ] **Step 7: 시각 확인(수동, 선택)**

dev(`npm run dev`)에서 `/care/app/` 런처 하단이 8개 가로 행인지, 카드 스와이프·탭 진입 되는지, 375px에서 세로 무넘침인지. (자동 스크린샷 불안정 시 read_page/JS 실측으로 대체.)

---

## Self-Review

**Spec coverage(2026-07-24-module-browse-rows-design.md):**
- §1 2단계 교체 → Task 4 ✅ / §2 CategoryRow(제목만·가로스크롤·snap) → Task 3 ✅ / §3 ModuleCard(포스터 A·젬+제목·onPick·44px) → Task 2 ✅ / §4 moduleGem(섹션색 틴트·모듈별 모티프) → Task 1 ✅ / §5 컴포넌트 배치 → Task 1~4 파일 ✅ / §6 데이터 흐름(Launcher→CategoryRow→ModuleCard→onPick) → Task 3·4 ✅
- 검증(vitest 8행/카드/클릭, build, 모바일) → Task 1~4 테스트 + Task 4 Step 4~7 ✅
- 범위 밖(상세 URL·상단·추천) 무변경 유지 ✅

**Placeholder scan:** 모든 코드/명령/기대출력 실제값. MODULE_MOTIF 61개 전부 채움. "TBD" 없음. ✅

**Type/consistency:** `gemFor(id)`→`{motif,tint}`(T1)를 `ModuleCard`(T2)가 소비, `ModuleCard`(T2)를 `CategoryRow`(T3)가, `CategoryRow`(T3)를 `Launcher`(T4)가. import는 named `{ CategoryRow }`·`{ ModuleCard }`·`{ Gem }`·`{ gemFor }` 일관. 섹션색 예시 `mood→#3b82f6`(calm edge)로 테스트·데이터 일치. ✅

**리스크:** Task 4는 App.jsx(mom WIP 걸침) 수정 — `git add src/App.jsx`만, `git diff --staged`로 의도분만 확인. 브라우즈 블록 경계(주석~닫는 div)는 실제 파일에서 정확히 집어 교체.
