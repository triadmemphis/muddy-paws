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

// "4 weeks" for 28 days, rounded to whole weeks; short spans stay in days.
export function formatSpan(days: number): string {
  const rounded = Math.round(days)
  if (rounded < 7) return rounded === 1 ? '1 day' : `${rounded} days`
  const weeks = Math.round(rounded / 7)
  return weeks === 1 ? '1 week' : `${weeks} weeks`
}

// "Sep 12" for "2026-09-12", with the year added when it is not this year.
export function formatDay(date: string, thisYear = today().slice(0, 4)): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: date.startsWith(thisYear) ? undefined : 'numeric',
  })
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
