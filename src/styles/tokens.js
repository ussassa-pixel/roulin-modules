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
