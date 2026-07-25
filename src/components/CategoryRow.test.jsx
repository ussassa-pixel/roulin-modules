import { render, screen, fireEvent } from '@testing-library/react'
import { CategoryRow } from './CategoryRow'

const section = { key: 'calm', title: '가라앉히기', ids: ['mood', 'breathing', 'nope'] }
const modules = [
  { id: 'mood', title: '지금 마음 온도' },
  { id: 'breathing', title: '호흡 원' },
]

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
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })
  it('카드 클릭 시 onPick(id)', () => {
    const onPick = vi.fn()
    render(<CategoryRow section={section} modules={modules} onPick={onPick} />)
    fireEvent.click(screen.getByRole('button', { name: /호흡 원/ }))
    expect(onPick).toHaveBeenCalledWith('breathing')
  })
})
