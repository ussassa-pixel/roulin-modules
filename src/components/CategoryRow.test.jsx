import { render, screen, fireEvent } from '@testing-library/react'
import { CategoryRow } from './CategoryRow'

const section = { key: 'calm', title: '가라앉히기', ids: ['mood', 'breathing', 'nope'] }
const modules = [
  { id: 'mood', title: '지금 마음 온도' },
  { id: 'breathing', title: '호흡 원' },
]

const cardButtons = () =>
  screen.getAllByRole('button').filter((b) => !(b.getAttribute('aria-label') || '').includes('카드 보기'))

// 화살표 활성/비활성은 스크롤 가능 여부에서 나오므로 jsdom에 크기를 심어준다.
const sizeRow = ({ scrollWidth = 1200, clientWidth = 400, scrollLeft = 0 } = {}) => {
  const row = document.querySelector('.row-scroll')
  Object.defineProperty(row, 'scrollWidth', { value: scrollWidth, configurable: true })
  Object.defineProperty(row, 'clientWidth', { value: clientWidth, configurable: true })
  row.scrollLeft = scrollLeft
  return row
}

describe('CategoryRow', () => {
  it('섹션 제목을 렌더한다', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByText('가라앉히기')).toBeInTheDocument()
  })
  it('섹션을 대표하는 실사 이미지를 렌더한다', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByRole('img', { name: '가라앉히기' })).toHaveAttribute('data-art-kind', 'photo')
  })
  it('존재하는 모듈만 카드로 렌더(없는 id 제외)', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByText('지금 마음 온도')).toBeInTheDocument()
    expect(screen.getByText('호흡 원')).toBeInTheDocument()
    expect(cardButtons()).toHaveLength(2)
  })
  it('카드 클릭 시 onPick(id)', () => {
    const onPick = vi.fn()
    render(<CategoryRow section={section} modules={modules} onPick={onPick} />)
    fireEvent.click(screen.getByRole('button', { name: /호흡 원/ }))
    expect(onPick).toHaveBeenCalledWith('breathing')
  })

  // ── 데스크톱 조작(2026-07-27) ──
  // 스크롤바를 숨겨둔 탓에 마우스로는 행을 넘길 방법이 하나도 없던 회귀를 막는다.
  it('좌우 화살표 버튼을 제공한다', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByRole('button', { name: '가라앉히기 이전 카드 보기' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '가라앉히기 다음 카드 보기' })).toBeInTheDocument()
  })

  it('맨 앞에서는 이전 화살표가 비활성', () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    expect(screen.getByRole('button', { name: /이전 카드 보기/ })).toBeDisabled()
  })

  it('다음 화살표를 누르면 행을 가로로 스크롤한다', async () => {
    render(<CategoryRow section={section} modules={modules} onPick={() => {}} />)
    const row = sizeRow()
    fireEvent.scroll(row) // jsdom은 마운트 시 크기가 0이라 화살표가 비활성 — 크기를 심고 재동기화
    fireEvent.click(screen.getByRole('button', { name: /다음 카드 보기/ }))
    // 한 화면(clientWidth 400 × 0.8 = 320)만큼 트윈으로 이동한다.
    // scrollBy({behavior:'smooth'})는 임베드 환경에서 무시되므로 쓰지 않는다.
    await vi.waitFor(() => expect(row.scrollLeft).toBe(320))
  })

  it('드래그로 넘긴 뒤에는 카드 클릭이 발생하지 않는다', () => {
    const onPick = vi.fn()
    render(<CategoryRow section={section} modules={modules} onPick={onPick} />)
    const row = sizeRow()

    fireEvent.pointerDown(row, { pointerType: 'mouse', button: 0, clientX: 300 })
    fireEvent.pointerMove(row, { pointerType: 'mouse', clientX: 180 })
    fireEvent.pointerUp(row, { pointerType: 'mouse' })
    fireEvent.click(screen.getByRole('button', { name: /호흡 원/ }))

    expect(onPick).not.toHaveBeenCalled()
    expect(row.scrollLeft).toBe(120)
  })

  it('드래그 없이 누르면 평소대로 카드가 열린다', () => {
    const onPick = vi.fn()
    render(<CategoryRow section={section} modules={modules} onPick={onPick} />)
    const row = sizeRow()

    fireEvent.pointerDown(row, { pointerType: 'mouse', button: 0, clientX: 300 })
    fireEvent.pointerMove(row, { pointerType: 'mouse', clientX: 302 })
    fireEvent.pointerUp(row, { pointerType: 'mouse' })
    fireEvent.click(screen.getByRole('button', { name: /호흡 원/ }))

    expect(onPick).toHaveBeenCalledWith('breathing')
  })

  it('터치 포인터는 드래그 핸들러가 가로채지 않는다(네이티브 스와이프 유지)', () => {
    const onPick = vi.fn()
    render(<CategoryRow section={section} modules={modules} onPick={onPick} />)
    const row = sizeRow()

    fireEvent.pointerDown(row, { pointerType: 'touch', button: 0, clientX: 300 })
    fireEvent.pointerMove(row, { pointerType: 'touch', clientX: 180 })
    fireEvent.pointerUp(row, { pointerType: 'touch' })

    expect(row.scrollLeft).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: /호흡 원/ }))
    expect(onPick).toHaveBeenCalledWith('breathing')
  })
})
