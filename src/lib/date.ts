// Dates are "YYYY-MM-DD" and months "YYYY-MM", always in the user's local time zone.
// Avoid toISOString() here: it converts to UTC and can return the previous day.

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function toMonth(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function today() {
  const d = new Date()
  return `${toMonth(d)}-${pad(d.getDate())}`
}

export function monthOf(date: string) {
  return date.slice(0, 7)
}

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number)
  return toMonth(new Date(y, m - 1 + delta, 1))
}

export function formatMonth(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export function formatDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** "Oct 24, 2026" — for ranges that can span years. */
export function formatFullDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
