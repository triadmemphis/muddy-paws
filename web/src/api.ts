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

export const STATUSES = ['booked', 'completed', 'cancelled', 'no_show']

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`${method} ${path} failed (${response.status})`)
  return response.json()
}
