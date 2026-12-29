export const DAY_MS = 86_400_000

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(at: number): string {
  const d = new Date(at)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** The local day before the given time. Uses the calendar, so clock changes do not matter. */
export function previousDayKey(at: number): string {
  const d = new Date(at)
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12).getTime())
}
