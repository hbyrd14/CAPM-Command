import { getQuestion } from '../content/questions'
import type { Activity, AttemptMode, ExamRecord, Mission, SaveData } from '../types'
import { dayKey } from './dates'
import { computeMastery, reviewCard } from './mastery'
import { missionXp, touchStreak, XP } from './progression'

/** Old entries are dropped so that the save stays well inside browser storage limits. */
const MAX = { attempts: 5000, activity: 200, readiness: 180, exams: 100 }

export interface AnswerInput {
  q: string
  ok: boolean
  ms: number
  mode: AttemptMode
}

export function answerXp(save: SaveData, input: AnswerInput, now: number): number {
  if (!input.ok) return XP.studiedMistake
  const today = dayKey(now)
  const repeated = save.attempts.some((a) => a.q === input.q && a.ok && dayKey(a.at) === today)
  if (repeated) return XP.repeat
  const recovered = input.mode === 'review' && save.cards[input.q]?.lastOk === false
  return XP.correct[getQuestion(input.q).difficulty] + (recovered ? XP.recovered : 0)
}

export interface Challenge {
  id: string
  label: string
  progress: number
  goal: number
}

export function dailyChallenges(save: SaveData, now: number): Challenge[] {
  const today = dayKey(now)
  const todays = save.attempts.filter((a) => dayKey(a.at) === today)
  const domains = new Set(todays.map((a) => getQuestion(a.q).domain))
  const missedBefore = new Set<string>()
  const recovered = new Set<string>()
  for (const a of save.attempts) {
    if (!a.ok) missedBefore.add(a.q)
    else if (missedBefore.has(a.q)) {
      if (dayKey(a.at) === today) recovered.add(a.q)
      missedBefore.delete(a.q)
    }
  }
  return [
    { id: 'ten', label: 'Answer 10 questions', progress: Math.min(10, todays.length), goal: 10 },
    { id: 'spread', label: 'Practice all four domains', progress: domains.size, goal: 4 },
    { id: 'recover', label: 'Fix 2 past mistakes', progress: Math.min(2, recovered.size), goal: 2 },
  ]
}

/** Runs after every change: streak, challenge rewards and today's readiness point. */
function finish(save: SaveData, now: number): SaveData {
  const today = dayKey(now)
  const done = save.challenges.day === today ? save.challenges.done : []
  const earned = dailyChallenges(save, now).filter((c) => c.progress >= c.goal && !done.includes(c.id))
  const { readiness } = computeMastery(save.attempts)
  return {
    ...save,
    xp: save.xp + earned.length * XP.challenge,
    streak: touchStreak(save.streak, now),
    challenges: { day: today, done: [...done, ...earned.map((c) => c.id)] },
    readiness: [...save.readiness.filter((r) => r.day !== today), { day: today, value: readiness }].slice(-MAX.readiness),
  }
}

/** Records answers in order. Returns the XP paid for the answers alone. */
export function recordAnswers(save: SaveData, inputs: AnswerInput[], now: number): { save: SaveData; xp: number } {
  let next = save
  let total = 0
  for (const input of inputs) {
    const xp = answerXp(next, input, now)
    total += xp
    next = {
      ...next,
      xp: next.xp + xp,
      attempts: [...next.attempts, { q: input.q, ok: input.ok, at: now, mode: input.mode, ms: Math.round(input.ms) }].slice(-MAX.attempts),
      cards: { ...next.cards, [input.q]: reviewCard(next.cards[input.q], input.ok, now) },
    }
  }
  return { save: inputs.length ? finish(next, now) : next, xp: total }
}

export function logActivity(save: SaveData, activity: Activity): SaveData {
  return { ...save, activity: [...save.activity, activity].slice(-MAX.activity) }
}

export function recordExam(save: SaveData, exam: ExamRecord, answers: AnswerInput[]): { save: SaveData; xp: number } {
  const result = recordAnswers(save, answers, exam.at)
  const score = Math.round((exam.correct / exam.total) * 100)
  const next = logActivity(
    { ...result.save, exams: [...result.save.exams, exam].slice(-MAX.exams) },
    { at: exam.at, kind: 'exam', label: `Practice exam, ${exam.total} questions`, score, xp: result.xp },
  )
  return { save: next, xp: result.xp }
}

export function recordMission(save: SaveData, mission: Mission, score: number, passed: boolean, now: number): { save: SaveData; xp: number } {
  const before = save.missions[mission.id]
  const xp = missionXp(score, before?.best, passed, before?.passed ?? false, mission.difficulty, mission.kind === 'boss')
  const record = {
    best: Math.max(score, before?.best ?? 0),
    plays: (before?.plays ?? 0) + 1,
    passed: passed || (before?.passed ?? false),
    lastAt: now,
  }
  const next = logActivity(
    { ...save, xp: save.xp + xp, missions: { ...save.missions, [mission.id]: record } },
    { at: now, kind: mission.kind, label: mission.title, score, xp },
  )
  return { save: finish(next, now), xp }
}

export function isUnlocked(save: SaveData, mission: Mission): boolean {
  return !mission.requires || Boolean(save.missions[mission.requires]?.passed)
}
