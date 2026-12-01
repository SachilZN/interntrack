export type ApplicationStatus = 'Wishlist' | 'Applied' | 'Interview' | 'Offer' | 'Rejected'

export const STATUSES: ApplicationStatus[] = [
  'Wishlist',
  'Applied',
  'Interview',
  'Offer',
  'Rejected',
]

export interface JobApplication {
  id: number
  company: string
  role: string
  status: ApplicationStatus
  appliedOn: string
  notes: string | null
}

export type JobApplicationInput = Omit<JobApplication, 'id'>
