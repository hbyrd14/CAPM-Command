import { DOMAINS, EXAM_FORMAT } from '../content/eco'
import { QUESTIONS, getQuestion } from '../content/questions'
import type { DomainId, Question, SaveData } from '../types'
import { bandFor, type Mastery } from './mastery'
import { shuffle, type Rng } from './random'

/** One question as shown to the player, with its options in a fixed shuffled order. */
export interface Served {
  id: string
  order: string[]
}

export function serve(ids: string[], rng: Rng): Served[] {
  return ids.map((id) => ({ id, order: shuffle(getQuestion(id).choices.map((c) => c.id), rng) }))
}

export interface TrainingFilter {
  domain?: DomainId
  objective?: string
}

export function questionsFor(filter: TrainingFilter): Question[] {
  return QUESTIONS.filter(
    (q) => (!filter.domain || q.domain === filter.domain) && (!filter.objective || q.objective === filter.objective),
  )
}

/** Favors missed, unseen, weak and due questions, and fits difficulty to the player's band. */
export function pickTraining(filter: TrainingFilter, count: number, save: SaveData, mastery: Mastery, now: number, rng: Rng): string[] {
  const priority = (q: Question): number => {
    const card = save.cards[q.id]
    const { accuracy } = mastery.objectives[q.objective]
    let score = rng()
    if (!card) score += 2
    else if (!card.lastOk) score += 3
    else if (card.due <= now) score += 1.5
    else score -= 2
    if (accuracy !== null) score += 2 * (1 - accuracy)
    const band = bandFor(mastery.domains[q.domain].accuracy).id
    if (band === 'advanced') score += q.difficulty * 0.5
    if (band === 'reinforce') score -= q.difficulty * 0.5
    return score
  }
  return questionsFor(filter)
    .map((q) => ({ id: q.id, score: priority(q) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((x) => x.id)
}

/** Splits a number of questions across domains by exam weight (largest remainder). */
export function examBlueprint(count: number): Record<DomainId, number> {
  const rows = DOMAINS.map((d) => ({ id: d.id, exact: (count * d.weight) / 100 }))
  const out = Object.fromEntries(rows.map((r) => [r.id, Math.floor(r.exact)])) as Record<DomainId, number>
  let left = count - Object.values(out).reduce((a, b) => a + b, 0)
  for (const r of rows.sort((a, b) => (b.exact % 1) - (a.exact % 1))) {
    if (left-- <= 0) break
    out[r.id]++
  }
  return out
}

/** True when the bank holds enough questions to fill the blueprint without repeats. */
export function canBuildExam(count: number): boolean {
  const need = examBlueprint(count)
  return DOMAINS.every((d) => questionsFor({ domain: d.id }).length >= need[d.id])
}

export function pickExam(count: number, rng: Rng): string[] {
  const need = examBlueprint(count)
  const picked = DOMAINS.flatMap((d) => shuffle(questionsFor({ domain: d.id }), rng).slice(0, need[d.id]))
  return shuffle(picked, rng).map((q) => q.id)
}

/** Practice exams keep the real exam's pace of 72 seconds a question. */
export function examSeconds(count: number): number {
  return count * EXAM_FORMAT.secondsPerQuestion
}
