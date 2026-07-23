import { render, screen } from '@testing-library/react'
import { SpeechProvider } from '../context/SpeechContext'
import BrainDump from './BrainDump'

vi.mock('../lib/tts')

it('renders the intro with the gem illustration (no grey clip-art stroke)', () => {
  const { container } = render(
    <SpeechProvider><BrainDump onExit={() => {}} /></SpeechProvider>,
  )
  expect(screen.getByText('머릿속 비우기')).toBeInTheDocument()
  const html = container.innerHTML
  expect(html).not.toContain('#c9c2b2')      // 옛 회색 stroke 제거 확인
  expect(html).toContain('url(#mind-gem)')   // 젬 채움 적용 확인
})
