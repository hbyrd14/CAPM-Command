import type { Difficulty, SaveData } from '../types'
import { dayKey, previousDayKey } from './dates'

export const XP = {
  correct: { 1: 10, 2: 15, 3: 20 } as Record<Difficulty, number>,
  /** For working through the explanation of a missed question. */
  studiedMistake: 3,
  /** Added when a question missed before is answered correctly in Review. */
  recovered: 10,
  /** A question already answered correctly today. */
  repeat: 2,
  challenge: 40,
}

const TITLES = [
  'Project Intern', 'Project Assistant', 'Project Coordinator', 'Senior Coordinator', 'Associate Project Manager',
  'Project Manager', 'Senior Project Manager', 'Program Lead', 'Program Director', 'Head of Project Operations',
]

/** Total XP needed to reach a level. Each level needs 100 more than the one before. */
export function xpForLevel(level: number): number {
  return 50 * (level - 1) * (level + 2)
}

export function levelInfo(xp: number) {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  const floor = xpForLevel(level)
  const next = xpForLevel(level + 1)
  return { level, title: TITLES[Math.min(level, TITLES.length) - 1], into: xp - floor, span: next - floor, toNext: next - xp }
}

/** Counts today as a study day. */
export function touchStreak(streak: SaveData['streak'], now: number): SaveData['streak'] {
  const today = dayKey(now)
  if (streak.lastDay === today) return streak
  const current = streak.lastDay === previousDayKey(now) ? streak.current + 1 : 1
  return { current, best: Math.max(streak.best, current), lastDay: today }
}

/** The streak to show: it has lapsed if neither today nor yesterday was a study day. */
export function liveStreak(streak: SaveData['streak'], now: number): number {
  return streak.lastDay === dayKey(now) || streak.lastDay === previousDayKey(now) ? streak.current : 0
}

/** First pass pays in full. Replays pay only for the improvement over the best score. */
export function missionXp(score: number, previousBest: number | undefined, passed: boolean, passedBefore: boolean, difficulty: Difficulty, boss: boolean): number {
  const rate = (boss ? 2 : 1) * difficulty
  const improvement = Math.max(0, score - (previousBest ?? 0))
  const firstPass = passed && !passedBefore ? 75 * rate : 0
  return Math.round(improvement * rate) + firstPass
}
