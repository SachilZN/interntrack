import type { JobApplication, JobApplicationInput } from './types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5080'
const API_URL = `${BASE_URL}/api/applications`

const jsonHeaders = { 'Content-Type': 'application/json' }

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const api = {
  list: () => fetch(API_URL).then((r) => handle<JobApplication[]>(r)),

  create: (input: JobApplicationInput) =>
    fetch(API_URL, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(input),
    }).then((r) => handle<JobApplication>(r)),

  update: (id: number, input: JobApplicationInput) =>
    fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify(input),
    }).then((r) => handle<void>(r)),

  remove: (id: number) =>
    fetch(`${API_URL}/${id}`, { method: 'DELETE' }).then((r) => handle<void>(r)),
}
