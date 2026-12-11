export type Client = { id: number; name: string; phone: string; email: string; dogs?: Dog[] }
export type Dog = { id: number; name: string; breed: string; size: string; client_id: number; client?: Client }
export type Groomer = { id: number; name: string }
export type Service = { id: number; name: string; duration_minutes: number; price: string }
export type Appointment = {
  id: number
  start_time: string
  status: string
  created_at: string
  dog: Dog
  groomer: Groomer
  service: Service
}

// From GET /due_backs: regular dogs that are overdue, grouped by household, most overdue first.
export type DueDog = {
  dog: Pick<Dog, 'id' | 'name' | 'breed' | 'size'>
  usual_gap_days: number
  last_visit: string // "2026-09-12"
  overdue_days: number
  last_service: Pick<Service, 'id' | 'name'>
  last_groomer: Groomer
}
export type DueHousehold = { client: Pick<Client, 'id' | 'name' | 'phone'>; dogs: DueDog[] }
export type DueBacks = { households: DueHousehold[] }

export const STATUSES = ['booked', 'completed', 'cancelled', 'no_show']

export function statusLabel(status: string): string {
  return status.replace('_', ' ')
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (response.status === 422) {
    // Rails sends validation errors as { field: [messages] }
    const errors: Record<string, string[]> = await response.json()
    throw new Error(Object.entries(errors).map(([field, messages]) => `${field.replace('_', ' ')} ${messages.join(', ')}`).join('; '))
  }
  if (!response.ok) throw new Error(`${method} ${path} failed (${response.status})`)
  return response.json()
}
