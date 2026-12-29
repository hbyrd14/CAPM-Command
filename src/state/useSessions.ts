import { getObjective, getDomain } from '../content/eco'
import { getMission } from '../content/missions'
import { startRun } from '../engine/mission'
import { examSeconds, pickExam, pickTraining, serve, type TrainingFilter } from '../engine/questions'
import { makeRng, newSeed } from '../engine/random'
import { usePlayer } from './GameContext'
import { go } from './router'

/** Starts each kind of session and opens its screen. */
export function useStart() {
  const { save, mastery, queue, setSession } = usePlayer()

  const quiz = (mode: 'training' | 'review', label: string, ids: string[]) => {
    if (!ids.length) return
    setSession('quiz', { mode, label, items: serve(ids, makeRng(newSeed())), index: 0, picked: [], xp: 0, finished: false })
    go('quiz')
  }

  return {
    quiz,
    training: (filter: TrainingFilter, count: number) => {
      const label = filter.objective ? getObjective(filter.objective).name : filter.domain ? getDomain(filter.domain).short : 'All domains'
      quiz('training', label, pickTraining(filter, count, save, mastery, Date.now(), makeRng(newSeed())))
    },
    review: (kind: keyof typeof queue | 'all') => {
      const ids = kind === 'all' ? [...queue.missed, ...queue.due, ...queue.weak] : queue[kind]
      const label = { all: 'Review', missed: 'Missed questions', weak: 'Weak objectives', due: 'Due for a refresh' }[kind]
      quiz('review', label, ids.slice(0, 15))
    },
    exam: (count: number) => {
      const rng = makeRng(newSeed())
      const now = Date.now()
      setSession('exam', {
        items: serve(pickExam(count, rng), rng), index: 0, answers: {}, flagged: [], spent: {},
        startedAt: now, deadline: now + examSeconds(count) * 1000, result: null, xp: 0,
      })
      go('exam')
    },
    mission: (id: string) => {
      const mission = getMission(id)
      if (!mission) return
      setSession('mission', startRun(mission, newSeed(), Date.now()))
      go('mission')
    },
  }
}
