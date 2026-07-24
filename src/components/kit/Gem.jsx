// 글래스 젬 — 모듈 인트로의 시각 앵커.
// 소프트 그라데이션 채움 + 후광 + 좌상단 광택. 기존 젬 패밀리(달·잎·하트)와 같은 결.
// 모듈은 의미에 맞는 motif와 tint만 고르면 된다.

const MOTIF_NAMES = [
  'orb', 'moon', 'leaf', 'heart', 'drop', 'star', 'sprout', 'wave', 'stone', 'cloud', 'ring', 'spark',
]

// viewBox 104x104 기준, 중심 (52,52). fill/stroke는 부모 <g>가 준다.
function MotifShape({ name, tint }) {
  switch (name) {
    case 'moon':
      // 초승달 — 큰 원(바깥) − 안쪽 원. 공처럼 보이지 않게 안쪽을 크게 파낸다.
      return <path d="M 62 22 A 32 32 0 1 0 62 82 A 26 26 0 1 1 62 22 Z" />
    case 'leaf':
      return <path d="M 52 82 Q 24 66, 28 40 Q 32 20, 54 22 Q 78 24, 76 46 Q 74 70, 52 82 Z" />
    case 'heart':
      return <path d="M 52 80 C 26 62, 26 34, 40 34 C 48 34, 52 44, 52 44 C 52 44, 56 34, 64 34 C 78 34, 78 62, 52 80 Z" />
    case 'drop':
      return <path d="M 52 20 Q 74 48, 74 60 A 22 22 0 1 1 30 60 Q 30 48, 52 20 Z" />
    case 'star':
      return <path d="M 52 20 L 60 42 L 84 44 L 66 59 L 71 82 L 52 69 L 33 82 L 38 59 L 20 44 L 44 42 Z" />
    case 'sprout':
      return <path d="M 52 84 L 52 50 Q 32 50, 28 30 Q 50 28, 52 50 Q 54 30, 76 28 Q 72 50, 52 50 Z" />
    case 'wave':
      return <path d="M 20 58 Q 34 40, 52 58 Q 70 76, 84 58 Q 84 78, 52 82 Q 20 78, 20 58 Z" />
    case 'stone':
      // 조약돌 — 완전한 원과 구분되게 살짝 비대칭.
      return <path d="M 30 52 Q 26 36, 44 32 Q 66 27, 78 42 Q 86 56, 72 70 Q 54 80, 38 72 Q 28 66, 30 52 Z" />
    case 'cloud':
      return <path d="M 34 70 A 15 15 0 0 1 36 40 A 19 19 0 0 1 70 38 A 16 16 0 0 1 72 70 Z" />
    case 'ring':
      // 동심원(과녁/렌즈) — 크림 구멍은 크림 배경에 묻히므로, 채운 원 + 안쪽 틴트 선으로
      // 확실히 '고리'로 읽히게 한다(intention=목표, relationlens=렌즈 의미와도 맞음).
      return (
        <>
          <circle cx="52" cy="52" r="30" />
          <circle cx="52" cy="52" r="13" fill="none" stroke={tint} strokeOpacity="0.55" strokeWidth="2.5" />
        </>
      )
    case 'spark':
      return <path d="M 52 18 Q 58 44, 84 52 Q 58 60, 52 86 Q 46 60, 20 52 Q 46 44, 52 18 Z" />
    case 'orb':
    default:
      return <circle cx="52" cy="52" r="30" />
  }
}

export function Gem({ motif = 'orb', tint = '#E0A33E', size = 104, className = '' }) {
  // 같은 화면에 서로 다른 tint의 젬이 있어도 그라데이션 id가 충돌하지 않게 한다.
  const uid = `gem-${motif}-${String(tint).replace('#', '')}`
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 104 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={tint} stopOpacity="0.42" />
          <stop offset="100%" stopColor={tint} stopOpacity="0" />
        </radialGradient>
        {/* 흰 광택 → 틴트로 확실히 넘어가야 크림 배경 위에서 형체가 읽힌다. */}
        <radialGradient id={`${uid}-fill`} cx="38%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor={tint} stopOpacity="0.45" />
          <stop offset="100%" stopColor={tint} stopOpacity="0.9" />
        </radialGradient>
      </defs>

      {/* 후광 */}
      <circle cx="52" cy="50" r="50" fill={`url(#${uid}-halo)`} />

      {/* 젬 본체 — 소프트 채움 + 틴트 윤곽(크림 위 실루엣 판독) + 은은한 그림자로 입체감 */}
      <g
        fill={`url(#${uid}-fill)`}
        stroke={tint}
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 5px 12px ${tint}55)` }}
      >
        <MotifShape name={motif} tint={tint} />
      </g>

      {/* 좌상단 광택 */}
      <ellipse
        cx="43"
        cy="40"
        rx="9"
        ry="6"
        fill="#ffffff"
        opacity="0.5"
        style={{ transform: 'rotate(-18deg)', transformOrigin: '43px 40px' }}
      />
    </svg>
  )
}

export { MOTIF_NAMES }
