import { describe, expect, it } from 'vitest'
import { getMission, MISSIONS } from '../src/content/missions'
import { QUESTIONS, getQuestion } from '../src/content/questions'
import { DAY_MS } from '../src/engine/dates'
import { bandFor, computeMastery, reviewCard, reviewQueue } from '../src/engine/mastery'
import * as M from '../src/engine/mission'
import { dailyChallenges, isUnlocked, recordAnswers, recordMission } from '../src/engine/progress'
import { levelInfo, liveStreak, missionXp, touchStreak, xpForLevel } from '../src/engine/progression'
import { canBuildExam, examBlueprint, pickExam, pickTraining, serve } from '../src/engine/questions'
import { makeRng } from '../src/engine/random'
import { recommend } from '../src/engine/recommend'
import { migrate, newSave, parseSave } from '../src/engine/save'
import type { Mission } from '../src/types'

const NOW = new Date(2026, 11, 29, 12).getTime()
const fresh = () => newSave('Test', NOW)

describe('exam building', () => {
  it('follows the domain weights', () => {
    expect(examBlueprint(150)).toEqual({ fundamentals: 54, predictive: 26, agile: 30, ba: 40 })
    expect(examBlueprint(30)).toEqual({ fundamentals: 11, predictive: 5, agile: 6, ba: 8 })
    const ids = pickExam(30, makeRng(1))
    expect(new Set(ids).size).toBe(30)
    expect(ids.filter((id) => getQuestion(id).domain === 'ba')).toHaveLength(8)
  })
  it('knows when the bank is too small', () => {
    expect(canBuildExam(30)).toBe(true)
    expect(canBuildExam(150)).toBe(false)
  })
  it('shuffles options without losing any', () => {
    const [s] = serve(['F-001'], makeRng(3))
    expect([...s.order].sort()).toEqual(getQuestion('F-001').choices.map((c) => c.id).sort())
  })
})

describe('mastery', () => {
  it('uses the thresholds from the specification', () => {
    expect([1, 0.9, 0.89, 0.75, 0.74, 0.6, 0.59, null].map((a) => bandFor(a).id)).toEqual([
      'advanced', 'advanced', 'mixed', 'mixed', 'targeted', 'targeted', 'reinforce', 'none',
    ])
  })
  it('gives full readiness only when every objective is right', () => {
    expect(computeMastery([]).readiness).toBe(0)
    const all = recordAnswers(fresh(), QUESTIONS.map((q) => ({ q: q.id, ok: true, ms: 1, mode: 'training' as const })), NOW).save
    expect(computeMastery(all.attempts).readiness).toBe(100)
  })
  it('spaces reviews and resets on a miss', () => {
    const one = reviewCard(undefined, true, NOW)
    expect(one).toMatchObject({ box: 1, due: NOW + DAY_MS })
    expect(reviewCard(one, true, NOW + 1000)).toBe(one)
    const two = reviewCard(one, true, NOW + DAY_MS)
    expect(two.due - (NOW + DAY_MS)).toBe(3 * DAY_MS)
    expect(reviewCard(two, false, NOW)).toMatchObject({ box: 0, due: NOW, lapses: 1 })
  })
  it('puts missed questions first in training', () => {
    const { save } = recordAnswers(fresh(), [{ q: 'P-003', ok: false, ms: 1, mode: 'training' }], NOW)
    const m = computeMastery(save.attempts)
    expect(pickTraining({ domain: 'predictive' }, 5, save, m, NOW, makeRng(1))[0]).toBe('P-003')
    expect(reviewQueue(save, m, QUESTIONS.map((q) => q.id), NOW).missed).toEqual(['P-003'])
  })
})

describe('progress', () => {
  it('pays XP by difficulty, less for repeats, and more for recovered mistakes', () => {
    const miss = recordAnswers(fresh(), [{ q: 'F-001', ok: false, ms: 1, mode: 'training' }], NOW)
    expect(miss.xp).toBe(3)
    const fixed = recordAnswers(miss.save, [{ q: 'F-001', ok: true, ms: 1, mode: 'review' }], NOW)
    expect(fixed.xp).toBe(25)
    expect(recordAnswers(fixed.save, [{ q: 'F-001', ok: true, ms: 1, mode: 'review' }], NOW).xp).toBe(2)
  })
  it('levels up at the right points', () => {
    expect(xpForLevel(1)).toBe(0)
    expect(levelInfo(199).level).toBe(1)
    expect(levelInfo(200)).toMatchObject({ level: 2, into: 0 })
  })
  it('counts study days in a row', () => {
    let s = touchStreak(fresh().streak, NOW)
    s = touchStreak(s, NOW + 1000)
    s = touchStreak(s, NOW + DAY_MS)
    expect(s.current).toBe(2)
    expect(liveStreak(s, NOW + 2 * DAY_MS)).toBe(2)
    expect(liveStreak(s, NOW + 3 * DAY_MS)).toBe(0)
    expect(touchStreak(s, NOW + 5 * DAY_MS)).toMatchObject({ current: 1, best: 2 })
  })
  it('pays a daily challenge once', () => {
    const ten = QUESTIONS.slice(0, 10).map((q) => ({ q: q.id, ok: true, ms: 1, mode: 'training' as const }))
    const a = recordAnswers(fresh(), ten, NOW)
    expect(a.save.xp).toBe(a.xp + 40)
    expect(dailyChallenges(a.save, NOW)[0].progress).toBe(10)
    const b = recordAnswers(a.save, [{ q: 'B-001', ok: true, ms: 1, mode: 'training' }], NOW)
    expect(b.save.xp).toBe(a.save.xp + b.xp)
  })
  it('pays mission replays for improvement only, and unlocks the next one', () => {
    expect(missionXp(80, undefined, true, false, 1, false)).toBe(155)
    expect(missionXp(80, 80, true, true, 1, false)).toBe(0)
    expect(missionXp(90, 80, true, true, 1, false)).toBe(10)
    const [first, second] = MISSIONS
    expect(isUnlocked(fresh(), second)).toBe(false)
    expect(isUnlocked(recordMission(fresh(), first, 80, true, NOW).save, second)).toBe(true)
  })
  it('recommends the first mission to a new player', () => {
    const s = fresh()
    const m = computeMastery([])
    expect(recommend(s, m, reviewQueue(s, m, [], NOW), NOW)).toMatchObject({ go: 'mission', missionId: 'ev-1' })
  })
})

type Policy = 'best' | 'workable' | 'poor'

function play(mission: Mission, policy: Policy) {
  let run = M.advance(mission, M.startRun(mission, 5, NOW))
  while (run.stage !== 'done') {
    const step = M.currentStep(mission, run)
    if (step.kind === 'decision') run = M.decide(mission, run, step.options.find((o) => o.rating === policy)!.id)
    else if (step.kind === 'event') run = M.resolveEvent(mission, run)
    else if (step.kind === 'question') {
      const q = getQuestion(step.questionId)
      run = M.answer(mission, run, policy === 'poor' ? q.choices[1].id : q.correctId)
    } else {
      const order = [...step.items].sort((a, b) => (policy === 'poor' ? a.weight - b.weight : b.weight - a.weight))
      let left = step.pool
      const plan: Record<string, number> = {}
      for (const i of order) left -= plan[i.id] = Math.min(left, i.need)
      run = M.allocate(mission, run, plan)
    }
    run = M.advance(mission, run)
  }
  return M.scoreRun(mission, run)
}

describe('missions', () => {
  it.each(MISSIONS.map((m) => [m.title, m] as const))('%s rewards good decisions and fails poor ones', (_t, m) => {
    const [best, mid, poor] = (['best', 'workable', 'poor'] as const).map((p) => play(m, p))
    console.log(m.title, best.score, mid.score, poor.score, 'pass', m.passScore)
    expect(best.passed).toBe(true)
    expect(best.score).toBeGreaterThanOrEqual(90)
    expect(mid.score).toBeLessThan(best.score)
    expect(poor.passed).toBe(false)
  })
  it('refuses to spend more than the pool', () => {
    const m = getMission('ev-1')!
    const run = { ...M.startRun(m, 1, NOW), stage: 'step' as const, index: 2 }
    expect(M.allocate(m, run, { audio: 9, stream: 9 })).toBe(run)
  })
  it('ends a boss battle when a gauge reaches zero', () => {
    const m = getMission('ev-boss')!
    const start = M.startRun(m, 1, NOW)
    const run = M.decide(m, { ...start, stage: 'step', gauges: { ...start.gauges, trust: 5 } }, 'c')
    expect(run.collapsed).toBe(true)
    expect(M.advance(m, run).stage).toBe('done')
    expect(M.scoreRun(m, run).passed).toBe(false)
  })
})

describe('saves', () => {
  it('survive a round trip', () => {
    const { save } = recordAnswers(fresh(), [{ q: 'F-001', ok: true, ms: 5, mode: 'exam' }], NOW)
    expect(parseSave(JSON.stringify(save))).toEqual(save)
  })
  it('migrate one version at a time', () => {
    const steps = { 1: (o: object) => ({ ...o, a: 1 }), 2: (o: object) => ({ ...o, b: 2 }) }
    expect(migrate({ version: 1 }, 3, steps)).toEqual({ version: 3, a: 1, b: 2 })
  })
  it('reject other data and newer versions, and drop damaged entries', () => {
    expect(() => parseSave('{"hello":1}')).toThrow()
    expect(() => parseSave(JSON.stringify({ ...fresh(), version: 99 }))).toThrow(/newer/)
    const odd = { ...fresh(), attempts: [null, { q: 'gone', ok: true, at: 1 }], xp: 'lots' }
    expect(parseSave(JSON.stringify(odd))).toMatchObject({ attempts: [], xp: 0 })
  })
})
