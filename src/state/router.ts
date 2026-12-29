import { useSyncExternalStore } from 'react'

export const ROUTES = ['dashboard', 'career', 'mission', 'training', 'quiz', 'exam', 'review', 'profile'] as const
export type Route = (typeof ROUTES)[number]

// The hash may be unavailable inside some embeds, so the route lives in memory
// and the hash only mirrors it.
let current: Route = read() ?? 'dashboard'
const listeners = new Set<() => void>()

function read(): Route | null {
  const name = location.hash.slice(1) as Route
  return ROUTES.includes(name) ? name : null
}

function set(route: Route) {
  if (route === current) return
  current = route
  scrollTo(0, 0)
  listeners.forEach((fn) => fn())
}

addEventListener('hashchange', () => set(read() ?? 'dashboard'))

export function go(route: Route) {
  set(route)
  try {
    if (read() !== route) location.hash = route
  } catch {
    // Navigation still works without the hash.
  }
}

export function useRoute(): Route {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => current,
  )
}
