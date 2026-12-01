import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ApplicationForm from './ApplicationForm'

describe('ApplicationForm', () => {
  it('submits trimmed values', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true)
    render(<ApplicationForm submitLabel="Add application" onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Company'), '  Takealot  ')
    await userEvent.type(screen.getByLabelText('Role'), 'Junior Developer')
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Applied')
    await userEvent.click(screen.getByRole('button', { name: 'Add application' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        company: 'Takealot',
        role: 'Junior Developer',
        status: 'Applied',
        notes: null,
      }),
    )
  })

  it('clears the form after a successful add', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true)
    render(<ApplicationForm submitLabel="Add application" onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Company'), 'Takealot')
    await userEvent.type(screen.getByLabelText('Role'), 'Junior Developer')
    await userEvent.click(screen.getByRole('button', { name: 'Add application' }))

    await waitFor(() => expect(screen.getByLabelText('Company')).toHaveValue(''))
    expect(screen.getByLabelText('Role')).toHaveValue('')
  })

  it('pre-fills values in edit mode and supports cancel', async () => {
    const onCancel = vi.fn()
    render(
      <ApplicationForm
        initial={{
          company: 'Discovery',
          role: 'Graduate Developer',
          status: 'Interview',
          appliedOn: '2026-11-20',
          notes: 'Second round',
        }}
        submitLabel="Save changes"
        onSubmit={vi.fn()}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByLabelText('Company')).toHaveValue('Discovery')
    expect(screen.getByLabelText('Status')).toHaveValue('Interview')

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
