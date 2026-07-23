import { render, screen, fireEvent } from '@testing-library/react'
import { SpeechProvider } from '../context/SpeechContext'
import FocusSound from './FocusSound'

vi.mock('../lib/tts')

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
