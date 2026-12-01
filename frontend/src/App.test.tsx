import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { api } from './api'
import type { JobApplication } from './types'

vi.mock('./api', () => ({
  api: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}))

const sample: JobApplication[] = [
  { id: 1, company: 'Takealot', role: 'Junior Developer', status: 'Applied', appliedOn: '2026-12-01', notes: null },
  { id: 2, company: 'Discovery', role: 'Graduate Developer', status: 'Interview', appliedOn: '2026-11-20', notes: 'Second round' },
]

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('shows applications from the API', async () => {
    vi.mocked(api.list).mockResolvedValue(sample)
    render(<App />)

    expect(await screen.findByText('Takealot')).toBeInTheDocument()
    expect(screen.getByText('Discovery')).toBeInTheDocument()
  })

  it('filters by status', async () => {
    vi.mocked(api.list).mockResolvedValue(sample)
    render(<App />)
    await screen.findByText('Takealot')

    await userEvent.click(screen.getByRole('button', { name: 'Interview (1)' }))

    expect(screen.queryByText('Takealot')).not.toBeInTheDocument()
    expect(screen.getByText('Discovery')).toBeInTheDocument()
  })

  it('shows an error when the API is unreachable', async () => {
    vi.mocked(api.list).mockRejectedValue(new Error('down'))
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the API')
  })

  it('removes an application after delete is confirmed', async () => {
    vi.mocked(api.list).mockResolvedValue(sample)
    vi.mocked(api.remove).mockResolvedValue(undefined)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    await screen.findByText('Takealot')

    // Newest first, so the first Delete button belongs to Takealot (id 1)
    const [firstDelete] = screen.getAllByRole('button', { name: 'Delete' })
    await userEvent.click(firstDelete)

    await waitFor(() => expect(screen.queryByText('Takealot')).not.toBeInTheDocument())
    expect(api.remove).toHaveBeenCalledWith(1)
    expect(screen.getByText('Discovery')).toBeInTheDocument()
  })
})
