import { useCallback, useEffect, useRef, useState } from 'react'

// 가로 카드 행을 마우스로도 넘길 수 있게 한다.
//
// 배경: .row-scroll은 스크롤바를 숨긴다(index.css). 터치에선 스와이프로 넘어가지만
// 데스크톱엔 조작 수단이 하나도 남지 않아, 16개짜리 행에서 3~4개만 접근 가능했다.
// 여기서 셋을 붙인다 — ① 포인터 드래그 ② 세로휠→가로 매핑 ③ 좌우 화살표.
//
// 터치는 브라우저 네이티브 스크롤을 그대로 쓴다(드래그는 pointerType==='mouse'만).
export function useRowScroll() {
  const ref = useRef(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: true })
  const drag = useRef({ active: false, moved: 0, startX: 0, startScroll: 0 })
  const raf = useRef(0)
  const safety = useRef(0)

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      clearTimeout(safety.current)
    },
    []
  )

  // 행에는 좌우 패딩(px-6)이 있고 카드는 snap-align:start다. 그래서 '맨 앞'의
  // 정지 위치는 scrollLeft 0이 아니라 padding-left(=24)다. 이걸 감안하지 않으면
  // 처음으로 돌아와도 이전 화살표가 계속 활성으로 남는다.
  const pad = useRef({ left: 0, right: 0 })
  const measurePad = useCallback(() => {
    const el = ref.current
    if (!el || typeof getComputedStyle !== 'function') return
    const cs = getComputedStyle(el)
    pad.current = { left: parseFloat(cs.paddingLeft) || 0, right: parseFloat(cs.paddingRight) || 0 }
  }, [])

  const sync = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdges({
      atStart: el.scrollLeft <= pad.current.left + 1,
      atEnd: max <= 1 || el.scrollLeft >= max - pad.current.right - 1,
    })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    measurePad()
    sync()

    // 세로 휠을 가로로 흘린다. 행의 끝에 닿으면 preventDefault를 하지 않아
    // 페이지 세로 스크롤로 자연스럽게 넘어간다(스크롤 갇힘 방지).
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return // 트랙패드 가로 제스처는 그대로
      const max = el.scrollWidth - el.clientWidth
      if (max <= 0) return
      const next = el.scrollLeft + e.deltaY
      if (next < 0 || next > max) return
      e.preventDefault()
      el.scrollLeft = next
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('scroll', sync, { passive: true })

    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        measurePad()
        sync()
      })
      ro.observe(el)
    }
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('scroll', sync)
      if (ro) ro.disconnect()
    }
  }, [sync, measurePad])

  const onPointerDown = useCallback((e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = ref.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    drag.current = { active: true, moved: 0, startX: e.clientX, startScroll: el.scrollLeft }
    // 드래그 중엔 스냅을 끈다 — mandatory 스냅이 드래그를 계속 되돌린다.
    el.style.scrollSnapType = 'none'
  }, [])

  const onPointerMove = useCallback((e) => {
    if (!drag.current.active) return
    const el = ref.current
    if (!el) return
    const dx = e.clientX - drag.current.startX
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx))
    el.scrollLeft = drag.current.startScroll - dx
  }, [])

  const endDrag = useCallback(() => {
    const el = ref.current
    if (el) el.style.scrollSnapType = ''
    drag.current.active = false
    sync()
  }, [sync])

  // 드래그로 끝난 포인터가 카드 클릭으로 새지 않게 캡처 단계에서 막는다.
  const onClickCapture = useCallback((e) => {
    if (drag.current.moved > 4) {
      e.preventDefault()
      e.stopPropagation()
    }
    drag.current.moved = 0
  }, [])

  // 화살표 한 번에 한 화면(80%)씩.
  //
  // ⚠️ scrollBy({behavior:'smooth'})를 쓰지 않는다. 임베드 브라우저·웹뷰에서 smooth가
  // 조용히 무시돼 화살표가 아무 반응도 안 하는 경우가 실측으로 확인됐다(auto는 정상).
  // care 앱은 iframe 안에서 돌아가므로 직접 트윈하는 편이 안전하다.
  const scrollByPage = useCallback((dir) => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const from = el.scrollLeft
    const target = Math.max(0, Math.min(max, from + dir * el.clientWidth * 0.8))
    if (target === from) return

    const reduce =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof requestAnimationFrame !== 'function') {
      el.scrollLeft = target
      return
    }

    cancelAnimationFrame(raf.current)
    clearTimeout(safety.current)
    el.style.scrollSnapType = 'none' // mandatory 스냅이 매 프레임 되돌린다
    const start = performance.now()
    const DUR = 280
    let settled = false
    const finish = () => {
      settled = true
      el.style.scrollSnapType = ''
      // 스크롤 이벤트만 믿지 않는다 — 숨겨진 탭에선 합쳐지거나 안 오기도 한다.
      // 이게 없으면 끝까지 갔는데도 화살표가 활성인 채로 남는다.
      sync()
    }
    const step = (now) => {
      const t = Math.min(1, (now - start) / DUR)
      el.scrollLeft = from + (target - from) * (1 - Math.pow(1 - t, 3))
      if (t < 1) raf.current = requestAnimationFrame(step)
      else finish()
    }
    raf.current = requestAnimationFrame(step)

    // rAF가 아예 안 도는 환경(백그라운드 탭·숨겨진 iframe·일부 웹뷰)에서는
    // 트윈이 시작조차 못 해 화살표가 죽은 것처럼 보인다. 그럴 땐 그냥 목적지로 보낸다.
    safety.current = setTimeout(() => {
      if (settled) return
      cancelAnimationFrame(raf.current)
      el.scrollLeft = target
      finish()
    }, DUR + 120)
  }, [sync])

  return {
    ref,
    edges,
    scrollByPage,
    // 스크롤 컨테이너에 그대로 펼쳐 붙인다
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerLeave: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
    },
  }
}
