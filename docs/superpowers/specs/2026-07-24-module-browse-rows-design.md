# 돌봄모듈 런처 — 넷플릭스식 가로 행 브라우즈 설계

- **대상:** `roulin-modules` 런처(`src/App.jsx`의 `Launcher`)
- **작성:** 2026-07-24
- **동기:** 팀 피드백 — "가라앉히기 아래에 상세 돌봄모듈을 바로(옆으로 스와이프하며) 탐색·접근하고 싶다"(넷플릭스식)
- **전제:** Tier 0~2(`feat/tier2-intro-migration`) 위에 얹음 — kit `Gem`·`ModuleIntro` 등 사용 가능.
- **범위 밖:** 모듈별 상세 URL(피드백 ①, 챗 FE 합작 별건), 런처 상단(히어로·"지금 어때요?"·시간대 배너·오늘의 행동·머문 자국)은 무변경.

## 배경(현재)
런처 하단 브라우즈는 **2단계**다: `SECTIONS` 카테고리 카드 8개 → 하나 눌러 → 그 섹션 모듈의 **세로 목록**(`App.jsx` Launcher의 `openSection` 분기). 진입 문턱이 있고 한눈에 못 본다.

## 목표
2단계를 없애고, **섹션마다 가로 스크롤 행**으로 모듈을 바로 노출·탐색·진입.

---

## 설계

### 1. 구조 (교체 범위)
`Launcher`의 `openSection === null ? <카테고리 카드> : <모듈 목록>` **2단계 블록 전체를** → `SECTIONS.map(s => <CategoryRow ... />)` **8개 가로 행**으로 교체. `openSection` 상태 제거. 상단 요소·`CareTrail`·추천 시트·`?module=` 딥링크는 그대로.

### 2. 한 행 = `CategoryRow`
- **섹션 제목만**(넷플릭스식, desc 없음) + 아래 **가로 스크롤 카드 스트립**.
- 스트립: `display:flex; overflow-x:auto; scroll-snap-type:x proximity`, 각 카드 `scroll-snap-align:start`. 모바일에서 **~2.5장** 보이며 옆으로 스와이프(다음 카드 살짝 엿보이는 여백).
- 스크롤바 숨김(`scrollbar-width:none` + `::-webkit-scrollbar{display:none}`), 좌우 패딩으로 첫/끝 카드 여백.

### 3. 카드 = `ModuleCard` (세로 포스터 · 스타일 A)
- 흰 배경 카드(`bg-white border border-line rounded-[14px]`), 세로: **젬(상단) + 제목(하단 한 줄)**, 가운데 정렬.
- 폭 고정(예 `w-[118px]`), `min-h-[44px]` 이상 터치. 탭 → `onPick(id)` = 기존 `setActiveModule(id)`와 동일 진입(2단계만 사라짐).
- 젬: `<Gem motif={MODULE_MOTIF[id]} tint={sectionColor(id)} size={52} />`.

### 4. 젬 배정 = `moduleGem`
- **틴트 = 그 모듈의 섹션 색**(`sections.js`의 `SECTIONS[].color.edge`). → 행마다 색이 통일돼 섹션이 시각적으로 묶임(기존 CareTrail 색 체계와 한 몸).
- **모티프 = 모듈별 1개**(`MODULE_MOTIF` 맵, id→motif). Tier 2에서 이미 배정한 모듈은 그 motif 재사용, 나머지 전 모듈도 의미에 맞게 배정(호흡류=orb, 정리=stone/ring, 수면=moon, 분노=spark, 재미=cloud 등). **모든 런처 모듈이 카드에 뜨므로 전원 필요.**
- 맵은 `src/content/moduleGem.js`에 두고 `sections.js`의 `sectionOf(id).color.edge`로 틴트 도출.

### 5. 컴포넌트 배치 (격리·테스트 가능)
| 파일 | 책임 |
|---|---|
| `src/components/ModuleCard.jsx` (생성) | 포스터 카드(젬+제목+onClick) |
| `src/components/CategoryRow.jsx` (생성) | 섹션 제목 + 가로 스크롤 스트립 |
| `src/content/moduleGem.js` (생성) | `MODULE_MOTIF`(id→motif) + `gemFor(id)`→{motif,tint} |
| `src/App.jsx` (수정) | `Launcher`의 2단계 블록 → `CategoryRow` 8개로 교체, `openSection` 제거 |
| `src/index.css` (수정, 소) | 스크롤바 숨김 유틸(`.row-scroll`) |

### 6. 데이터 흐름
`Launcher`가 `SECTIONS`를 순회 → 각 `CategoryRow`에 `section`(제목·ids)과 `modules`(App.jsx `MODULES`에서 id→{title})와 `onPick` 전달 → `CategoryRow`가 `section.ids`를 `ModuleCard`로 렌더 → 카드 클릭 → `onPick(id)` → `setActiveModule(id)`.

## 검증
- **vitest**(jsdom): `CategoryRow` — 주어진 ids 수만큼 카드 렌더 + 카드 클릭 시 `onPick(id)` 호출. `ModuleCard` — 제목 렌더 + 젬(svg) 존재 + 클릭 콜백. `moduleGem` — 모든 런처 id에 motif가 있고 tint가 섹션색과 일치.
- **빌드/모바일**: `npm run build` 그린, 375px에서 행 가로 스크롤 동작·세로 무넘침·카드 터치 44px.
- 기존 진입(`?module=`, 추천 시트, CareTrail) 무변경 회귀.

## 범위 밖 / 후속
- 모듈별 상세 URL(피드백 ①) — 챗 FE 라우팅 + iframe 동기화 별도 스펙.
- 행 개인화(추천 행 상단 고정 등) — 후속.
- 상단 히어로/추천 섹션 — 무변경.
