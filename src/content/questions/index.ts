import type { Question } from '../../types'
import { agile } from './agile'
import { ba } from './ba'
import { events } from './events'
import { fundamentals } from './fundamentals'
import { predictive } from './predictive'

/** Every question in the game. All are original study material, not PMI exam items. */
export const QUESTIONS: Question[] = [...fundamentals, ...predictive, ...agile, ...ba, ...events]

const byId = new Map(QUESTIONS.map((question) => [question.id, question]))

export function getQuestion(id: string): Question {
  const found = byId.get(id)
  if (!found) throw new Error(`Unknown question ${id}`)
  return found
}

/** Saved progress can mention questions that a later version removed. */
export function hasQuestion(id: string): boolean {
  return byId.has(id)
}
