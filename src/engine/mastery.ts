import { DOMAINS, OBJECTIVES } from '../content/eco'
import { getQuestion, hasQuestion } from '../content/questions'
import type { Attempt, Card, DomainId, Objective, SaveData } from '../types'
import { DAY_MS } from './dates'

/* ---------- Bands ---------- */

export type BandId = 'advanced' | 'mixed' | 'targeted' | 'reinforce' | 'none'

export interface Band {
  id: BandId
  label: string
  advice: string
}

/** Internal game thresholds. They are not PMI passing scores. */
export const BANDS: Record<BandId, Band> = {
  advanced: { id: 'advanced', label: 'Advanced practice', advice: 'Harder questions to stay sharp.' },
  mixed: { id: 'mixed', label: 'Mixed practice', advice: 'Solid. Keep mixing topics.' },
  targeted: { id: 'targeted', label: 'Targeted review', advice: 'Close the specific gaps.' },
  reinforce: { id: 'reinforce', label: 'Reinforcement', advice: 'Go back to the concept, then practice.' },
  none: { id: 'none', label: 'Not started', advice: 'No answers yet.' },
}

export function bandFor(accuracy: number | null): Band {
  if (accuracy === null) return BANDS.none
  const pct = Math.round(accuracy * 100)
  if (pct >= 90) return BANDS.advanced
  if (pct >= 75) return BANDS.mixed
  if (pct >= 60) return BANDS.targeted
  return BANDS.reinforce
}

/* ---------- Accuracy ---------- */

/** How many recent answers count, so that old mistakes fade. */
const DOMAIN_WINDOW = 40
const OBJECTIVE_WINDOW = 5

function accuracyOf(attempts: Attempt[]): number | null {
  return attempts.length ? attempts.filter((a) => a.ok).length / attempts.length : null
}

export interface MasteryStat {
  accuracy: number | null
  /** Answers counted in the accuracy. */
  sample: number
  attempts: number
}

export interface Mastery {
  overall: number | null
  domains: Record<DomainId, MasteryStat & { covered: number; objectives: number }>
  objectives: Record<string, MasteryStat>
  /** 0 to 100. See computeMastery. */
  readiness: number
}

/**
 * Readiness is an internal estimate. Each objective scores its recent
 * accuracy, or zero if it was never practiced. Objectives are averaged within
 * a domain, and domains are weighted as in the exam outline.
 */
export function computeMastery(attempts: Attempt[]): Mastery {
  const byDomain = new Map<string, Attempt[]>()
  const byObjective = new Map<string, Attempt[]>()
  const known = attempts.filter((a) => hasQuestion(a.q))
  const push = (map: Map<string, Attempt[]>, key: string, a: Attempt) => {
    const list = map.get(key)
    if (list) list.push(a)
    else map.set(key, [a])
  }
  for (const a of known) {
    const question = getQuestion(a.q)
    push(byDomain, question.domain, a)
    push(byObjective, question.objective, a)
  }
  const stat = (list: Attempt[] | undefined, window: number): MasteryStat => {
    const recent = (list ?? []).slice(-window)
    return { accuracy: accuracyOf(recent), sample: recent.length, attempts: list?.length ?? 0 }
  }

  const objectives: Mastery['objectives'] = {}
  for (const o of OBJECTIVES) objectives[o.id] = stat(byObjective.get(o.id), OBJECTIVE_WINDOW)

  const domains = {} as Mastery['domains']
  let readiness = 0
  for (const d of DOMAINS) {
    const own = OBJECTIVES.filter((o) => o.domain === d.id)
    const sum = own.reduce((total, o) => total + (objectives[o.id].accuracy ?? 0), 0)
    readiness += (sum / own.length) * d.weight
    domains[d.id] = {
      ...stat(byDomain.get(d.id), DOMAIN_WINDOW),
      covered: own.filter((o) => objectives[o.id].attempts > 0).length,
      objectives: own.length,
    }
  }
  return { overall: accuracyOf(known), domains, objectives, readiness: Math.round(readiness) }
}

/** Objectives below the mixed practice line, weakest first. */
export function weakObjectives(mastery: Mastery): Objective[] {
  return OBJECTIVES.filter((o) => {
    const { accuracy } = mastery.objectives[o.id]
    return accuracy !== null && Math.round(accuracy * 100) < 75
  }).sort((a, b) => mastery.objectives[a.id].accuracy! - mastery.objectives[b.id].accuracy!)
}

/* ---------- Spaced repetition ---------- */

/** Days until the next review, by box. */
const INTERVALS = [0, 1, 3, 7, 14, 30, 60]

export function reviewCard(card: Card | undefined, ok: boolean, now: number): Card {
  const lapses = card?.lapses ?? 0
  if (!ok) return { box: 0, due: now, lastOk: false, lapses: lapses + 1 }
  // Answering again before the review date does not push the card further out.
  if (card?.lastOk && now < card.due) return card
  const box = Math.min((card?.box ?? 0) + 1, INTERVALS.length - 1)
  return { box, due: now + INTERVALS[box] * DAY_MS, lastOk: true, lapses }
}

export interface ReviewQueue {
  missed: string[]
  weak: string[]
  due: string[]
}

export function reviewQueue(save: SaveData, mastery: Mastery, questionIds: string[], now: number): ReviewQueue {
  const weakIds = new Set(weakObjectives(mastery).map((o) => o.id))
  const queue: ReviewQueue = { missed: [], weak: [], due: [] }
  for (const id of questionIds) {
    const card = save.cards[id]
    if (card && !card.lastOk) queue.missed.push(id)
    else if (card && card.due <= now) queue.due.push(id)
    else if (weakIds.has(getQuestion(id).objective)) queue.weak.push(id)
  }
  queue.missed.sort((a, b) => save.cards[b].lapses - save.cards[a].lapses)
  queue.due.sort((a, b) => save.cards[a].due - save.cards[b].due)
  return queue
}
