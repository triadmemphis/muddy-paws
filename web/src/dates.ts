// The shop is in Central time. Show everything in shop time, not the browser's.
const SHOP_TIME_ZONE = 'America/Chicago'

// "2026-03-14"
export function today(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: SHOP_TIME_ZONE })
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { timeZone: SHOP_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    timeZone: SHOP_TIME_ZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
