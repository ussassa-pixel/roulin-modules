import { render, screen } from '@testing-library/react'
import { SpeechProvider } from '../context/SpeechContext'
import StopCard from './StopCard'

// tts는 브라우저 fetch/audio에 기대므로 jsdom에서 자동 목킹(마운트 시 prefetchTts 호출).
vi.mock('../lib/tts')

// 'stop' 단계가 에러 없이 렌더되고 테라코타 값을 쓰는지(네온 빨강 부재) 확인
it('renders the STOP phase without the old neon red', () => {
  const { container } = render(
    <SpeechProvider><StopCard onExit={() => {}} /></SpeechProvider>,
  )
  expect(screen.getByText('STOP')).toBeInTheDocument()
  const html = container.innerHTML
  expect(html).not.toContain('#ef4444')
  expect(html).not.toContain('#dc2626')
  expect(html).toContain('#A84A30')
})
