import { useState } from 'react'
import type { FormEvent } from 'react'
import { STATUSES } from '../types'
import type { ApplicationStatus, JobApplicationInput } from '../types'

interface Props {
  initial?: JobApplicationInput
  submitLabel: string
  onSubmit: (value: JobApplicationInput) => Promise<boolean>
  onCancel?: () => void
}

const today = () => new Date().toISOString().slice(0, 10)

export default function ApplicationForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [company, setCompany] = useState(initial?.company ?? '')
  const [role, setRole] = useState(initial?.role ?? '')
  const [status, setStatus] = useState<ApplicationStatus>(initial?.status ?? 'Wishlist')
  const [appliedOn, setAppliedOn] = useState(initial?.appliedOn ?? today())
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const ok = await onSubmit({
        company: company.trim(),
        role: role.trim(),
        status,
        appliedOn,
        notes: notes.trim() === '' ? null : notes.trim(),
      })
      if (ok && !initial) {
        setCompany('')
        setRole('')
        setStatus('Wishlist')
        setNotes('')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Company
        <input value={company} onChange={(e) => setCompany(e.target.value)} maxLength={150} required />
      </label>
      <label>
        Role
        <input value={role} onChange={(e) => setRole(e.target.value)} maxLength={150} required />
      </label>
      <label>
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input type="date" value={appliedOn} onChange={(e) => setAppliedOn(e.target.value)} required />
      </label>
      <label className="wide">
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
      </label>
      <div className="actions wide">
        <button type="submit" disabled={busy}>
          {busy ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
