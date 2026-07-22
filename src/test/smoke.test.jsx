import { render, screen } from '@testing-library/react'

describe('test harness', () => {
  it('renders a React element into jsdom', () => {
    render(<p>안녕하세요</p>)
    expect(screen.getByText('안녕하세요')).toBeInTheDocument()
  })
})
