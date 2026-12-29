import type { ExamRecord } from '../types'
import type { MissionRun } from '../engine/mission'
import type { Served } from '../engine/questions'

/** A training or review session in progress. */
export interface QuizSession {
  mode: 'training' | 'review'
  label: string
  items: Served[]
  index: number
  /** Chosen option for each question answered so far. */
  picked: string[]
  xp: number
  finished: boolean
}

export interface ExamSession {
  items: Served[]
  index: number
  answers: Record<number, string>
  flagged: number[]
  startedAt: number
  deadline: number
  /** Milliseconds spent on each question. */
  spent: Record<number, number>
  result: ExamRecord | null
  xp: number
}

/** A finished run keeps its reward, so that it is paid once. */
export type MissionSession = MissionRun & { xp?: number; previousBest?: number }

export interface Sessions {
  quiz: QuizSession | null
  exam: ExamSession | null
  mission: MissionSession | null
}

const KEYS = {
  quiz: 'capm-command:quiz:1',
  exam: 'capm-command:exam:1',
  mission: 'capm-command:mission:1',
} as const

export { KEYS as SESSION_KEYS }
