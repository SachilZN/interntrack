import { useEffect, useMemo, useState } from 'react'
import { api } from './api'
import ApplicationForm from './components/ApplicationForm'
import { STATUSES } from './types'
import type { ApplicationStatus, JobApplication, JobApplicationInput } from './types'

type Filter = ApplicationStatus | 'All'

export default function App() {
  const [items, setItems] = useState<JobApplication[]>([])
  const [filter, setFilter] = useState<Filter>('All')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .list()
      .then(setItems)
      .catch(() => setError('Could not reach the API. Is it running on port 5080?'))
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(
    () =>
      items
        .filter((i) => filter === 'All' || i.status === filter)
        .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn)),
    [items, filter],
  )

  const countFor = (s: Filter) =>
    s === 'All' ? items.length : items.filter((i) => i.status === s).length

  async function handleCreate(input: JobApplicationInput): Promise<boolean> {
    try {
      const created = await api.create(input)
      setItems((prev) => [created, ...prev])
      setError(null)
      return true
    } catch {
      setError('Could not save the application.')
      return false
    }
  }

  async function handleUpdate(id: number, input: JobApplicationInput): Promise<boolean> {
    try {
      await api.update(id, input)
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...input } : i)))
      setEditingId(null)
      setError(null)
      return true
    } catch {
      setError('Could not update the application.')
      return false
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this application?')) return
    try {
      await api.remove(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
      setError(null)
    } catch {
      setError('Could not delete the application.')
    }
  }

  return (
    <main className="container">
      <header>
        <h1>InternTrack</h1>
        <p className="muted">Keep track of every internship and graduate application in one place.</p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="card">
        <h2>Add application</h2>
        <ApplicationForm submitLabel="Add application" onSubmit={handleCreate} />
      </section>

      <nav className="filters" aria-label="Filter by status">
        {(['All', ...STATUSES] as Filter[]).map((s) => (
          <button
            key={s}
            className={s === filter ? 'chip active' : 'chip'}
            onClick={() => setFilter(s)}
          >
            {s} ({countFor(s)})
          </button>
        ))}
      </nav>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : visible.length === 0 ? (
        <p className="muted">No applications to show.</p>
      ) : (
        <ul className="list">
          {visible.map((item) =>
            editingId === item.id ? (
              <li key={item.id} className="card">
                <ApplicationForm
                  initial={{
                    company: item.company,
                    role: item.role,
                    status: item.status,
                    appliedOn: item.appliedOn,
                    notes: item.notes,
                  }}
                  submitLabel="Save changes"
                  onSubmit={(input) => handleUpdate(item.id, input)}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li key={item.id} className="card item">
                <div>
                  <h3>{item.company}</h3>
                  <p>{item.role}</p>
                  <p className="muted">Applied {item.appliedOn}</p>
                  {item.notes && <p className="notes">{item.notes}</p>}
                </div>
                <div className="side">
                  <select
                    className={`badge ${item.status.toLowerCase()}`}
                    value={item.status}
                    aria-label={`Status for ${item.company}`}
                    onChange={(e) =>
                      handleUpdate(item.id, {
                        company: item.company,
                        role: item.role,
                        status: e.target.value as ApplicationStatus,
                        appliedOn: item.appliedOn,
                        notes: item.notes,
                      })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <div className="actions">
                    <button className="secondary" onClick={() => setEditingId(item.id)}>
                      Edit
                    </button>
                    <button className="danger" onClick={() => handleDelete(item.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </main>
  )
}
