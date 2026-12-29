import { hasQuestion } from '../content/questions'
import type { SaveData } from '../types'

export const SAVE_VERSION = 1
export const SAVE_KEY = 'capm-command:save'
const RESCUE_KEY = 'capm-command:rescue'

type Loose = Record<string, unknown>

/**
 * One entry per old version: MIGRATIONS[1] turns a version 1 save into
 * version 2. When the shape of SaveData changes, raise SAVE_VERSION and add
 * the step here. Never edit an existing step.
 */
export const MIGRATIONS: Record<number, (old: Loose) => Loose> = {}

export function newSave(name: string, now: number): SaveData {
  return {
    version: SAVE_VERSION,
    profile: { name, createdAt: now },
    xp: 0,
    streak: { current: 0, best: 0, lastDay: '' },
    attempts: [],
    cards: {},
    missions: {},
    exams: [],
    activity: [],
    readiness: [],
    challenges: { day: '', done: [] },
  }
}

export function migrate(data: Loose, target = SAVE_VERSION, steps = MIGRATIONS): Loose {
  let current = data
  while ((current.version as number) < target) {
    const from = current.version as number
    const step = steps[from]
    if (!step) throw new Error(`No migration from version ${from}`)
    current = { ...step(current), version: from + 1 }
  }
  return current
}

const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Checks and repairs a parsed save. Throws if it is not one. */
export function parseSave(raw: string): SaveData {
  const parsed: unknown = JSON.parse(raw)
  if (!isObject(parsed) || !isNumber(parsed.version) || !isObject(parsed.profile)) throw new Error('This is not a CAPM COMMAND save.')
  if (parsed.version > SAVE_VERSION) throw new Error('This save comes from a newer version of the game.')
  const data = migrate(parsed)
  const profile = data.profile as Loose
  const base = newSave(typeof profile.name === 'string' ? profile.name.slice(0, 40) : 'Player', isNumber(profile.createdAt) ? profile.createdAt : 0)
  const list = <T>(v: unknown, ok: (x: Loose) => boolean) => (Array.isArray(v) ? v.filter((x) => isObject(x) && ok(x)) : []) as T[]
  const record = <T>(v: unknown, ok: (x: Loose, key: string) => boolean) =>
    (isObject(v) ? Object.fromEntries(Object.entries(v).filter(([k, x]) => isObject(x) && ok(x, k))) : {}) as Record<string, T>
  const streak = isObject(data.streak) ? data.streak : {}
  const challenges = isObject(data.challenges) ? data.challenges : {}
  return {
    ...base,
    xp: isNumber(data.xp) ? Math.max(0, data.xp) : 0,
    streak: {
      current: isNumber(streak.current) ? streak.current : 0,
      best: isNumber(streak.best) ? streak.best : 0,
      lastDay: typeof streak.lastDay === 'string' ? streak.lastDay : '',
    },
    attempts: list(data.attempts, (a) => typeof a.q === 'string' && hasQuestion(a.q) && typeof a.ok === 'boolean' && isNumber(a.at)),
    cards: record(data.cards, (c, id) => hasQuestion(id) && isNumber(c.box) && isNumber(c.due) && typeof c.lastOk === 'boolean' && isNumber(c.lapses)),
    missions: record(data.missions, (m) => isNumber(m.best) && isNumber(m.plays) && typeof m.passed === 'boolean'),
    exams: list(data.exams, (e) => isNumber(e.at) && isNumber(e.total) && isNumber(e.correct) && isObject(e.byDomain)),
    activity: list(data.activity, (a) => isNumber(a.at) && isNumber(a.score) && typeof a.label === 'string'),
    readiness: list(data.readiness, (r) => typeof r.day === 'string' && isNumber(r.value)),
    challenges: {
      day: typeof challenges.day === 'string' ? challenges.day : '',
      done: Array.isArray(challenges.done) ? challenges.done.filter((x): x is string => typeof x === 'string') : [],
    },
  }
}

/* ---------- Browser storage ---------- */

/** Storage can be missing or full. The game still runs without it. */
export function readKey(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeKey(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function loadSave(): SaveData | null {
  const raw = readKey(SAVE_KEY)
  if (!raw) return null
  try {
    return parseSave(raw)
  } catch {
    // Keep the unreadable save so that it can be recovered, and start clean.
    writeKey(RESCUE_KEY, raw)
    return null
  }
}

export function storeSave(save: SaveData): boolean {
  return writeKey(SAVE_KEY, JSON.stringify(save))
}
