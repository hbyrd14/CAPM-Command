import { DOMAINS } from '../content/eco'
import { MISSIONS } from '../content/missions'
import type { DomainId, SaveData } from '../types'
import { DAY_MS } from './dates'
import type { Mastery, ReviewQueue } from './mastery'
import { isUnlocked } from './progress'

export type Recommendation = { title: string; reason: string; action: string } & (
  | { go: 'mission'; missionId: string }
  | { go: 'review' }
  | { go: 'exam' }
  | { go: 'training'; domain: DomainId }
)

/** Picks one next step. Earlier rules win. */
export function recommend(save: SaveData, mastery: Mastery, queue: ReviewQueue, now: number): Recommendation {
  const nextMission = MISSIONS.find((m) => isUnlocked(save, m) && !save.missions[m.id]?.passed)
  const mission = (reason: string): Recommendation => ({
    go: 'mission', missionId: nextMission!.id, title: nextMission!.title, reason,
    action: save.missions[nextMission!.id] ? 'Try again' : 'Open briefing',
  })

  if (!save.attempts.length && nextMission) return mission(nextMission.tagline)

  if (queue.missed.length >= 4) {
    return { go: 'review', title: `Fix ${queue.missed.length} missed questions`, reason: 'Going back to a mistake soon after making it is the quickest gain you have.', action: 'Start review' }
  }

  const practiced = DOMAINS.filter((d) => mastery.domains[d.id].sample >= 4)
  const weakest = practiced.sort((a, b) => mastery.domains[a.id].accuracy! - mastery.domains[b.id].accuracy!)[0]
  if (weakest && mastery.domains[weakest.id].accuracy! < 0.6) {
    const pct = Math.round(mastery.domains[weakest.id].accuracy! * 100)
    return { go: 'training', domain: weakest.id, title: `Rebuild ${weakest.short}`, reason: `You are at ${pct}% in a domain worth ${weakest.weight}% of the exam.`, action: 'Start training' }
  }

  if (queue.due.length >= 5) {
    return { go: 'review', title: `Refresh ${queue.due.length} questions`, reason: 'You knew these before. They are due for a check before you forget them.', action: 'Start review' }
  }

  if (nextMission) return mission(nextMission.tagline)

  const lastExam = save.exams.at(-1)
  if (mastery.readiness >= 60 && (!lastExam || now - lastExam.at > 3 * DAY_MS)) {
    return { go: 'exam', title: 'Take a practice exam', reason: 'Your coverage is good enough for a timed test to tell you something.', action: 'Set up exam' }
  }

  // Otherwise work on the domain with the most exam weight still uncovered.
  const gap = [...DOMAINS].sort((a, b) => {
    const open = (d: (typeof DOMAINS)[number]) => d.weight * (1 - mastery.domains[d.id].covered / mastery.domains[d.id].objectives)
    return open(b) - open(a)
  })[0]
  const { covered, objectives } = mastery.domains[gap.id]
  return {
    go: 'training', domain: gap.id, title: `Practice ${gap.short}`,
    reason: covered < objectives ? `You have practiced ${covered} of its ${objectives} objectives.` : `It is worth ${gap.weight}% of the exam.`,
    action: 'Start training',
  }
}
