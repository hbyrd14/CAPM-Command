import { getQuestion } from '../content/questions'
import type { AllocateStep, Effects, Gauges, Mission, MissionStep } from '../types'
import { makeRng, shuffle } from './random'

export type Rating = 'best' | 'workable' | 'poor' | 'event'

export interface StepResult {
  stepId: string
  title: string
  rating: Rating
  /** What the player chose, in words. */
  choice: string
  effects: Effects
  outcome: string
  principle?: string
  objective?: string
  questionId?: string
  choiceId?: string
}

export interface MissionRun {
  missionId: string
  seed: number
  stage: 'briefing' | 'step' | 'result' | 'done'
  index: number
  gauges: Gauges
  flags: string[]
  log: StepResult[]
  /** A gauge reached zero in a boss battle. */
  collapsed: boolean
  startedAt: number
}

export function startRun(mission: Mission, seed: number, now: number): MissionRun {
  return { missionId: mission.id, seed, stage: 'briefing', index: 0, gauges: { ...mission.start }, flags: [], log: [], collapsed: false, startedAt: now }
}

export function currentStep(mission: Mission, run: MissionRun): MissionStep {
  return mission.steps[Math.min(run.index, mission.steps.length - 1)]
}

/** Shuffled ids, stable for one run, so the best option has no fixed place. */
export function optionOrder(ids: string[], run: MissionRun): string[] {
  return shuffle(ids, makeRng(run.seed + run.index * 7919))
}

const clampPct = (n: number) => Math.max(0, Math.min(100, n))

export function applyEffects(g: Gauges, e: Effects): Gauges {
  return {
    budget: Math.max(0, g.budget + (e.budget ?? 0)),
    days: Math.max(0, g.days + (e.days ?? 0)),
    quality: clampPct(g.quality + (e.quality ?? 0)),
    trust: clampPct(g.trust + (e.trust ?? 0)),
  }
}

function settle(mission: Mission, run: MissionRun, result: StepResult, flag?: string): MissionRun {
  const gauges = applyEffects(run.gauges, result.effects)
  const collapsed = mission.kind === 'boss' && Object.values(gauges).some((v) => v <= 0)
  return { ...run, stage: 'result', gauges, collapsed, flags: flag ? [...run.flags, flag] : run.flags, log: [...run.log, result] }
}

export function decide(mission: Mission, run: MissionRun, optionId: string): MissionRun {
  const step = currentStep(mission, run)
  if (step.kind !== 'decision' || run.stage !== 'step') return run
  const option = step.options.find((o) => o.id === optionId)
  if (!option) return run
  return settle(mission, run, {
    stepId: step.id, title: step.title, rating: option.rating, choice: option.label, effects: option.effects,
    outcome: option.outcome, principle: step.principle, objective: step.objective,
  }, option.flag)
}

export function eventVariant(step: MissionStep, run: MissionRun) {
  if (step.kind !== 'event') throw new Error('Not an event')
  return step.variants.find((v) => !v.ifFlag || run.flags.includes(v.ifFlag))!
}

export function resolveEvent(mission: Mission, run: MissionRun): MissionRun {
  const step = currentStep(mission, run)
  if (step.kind !== 'event' || run.stage !== 'step') return run
  const variant = eventVariant(step, run)
  return settle(mission, run, { stepId: step.id, title: step.title, rating: 'event', choice: '', effects: variant.effects, outcome: variant.text })
}

export function allocationCost(step: AllocateStep, plan: Record<string, number>) {
  const effects: Required<Effects> = { budget: 0, days: 0, quality: 0, trust: 0 }
  let cost = 0
  const short: string[] = []
  for (const item of step.items) {
    const gap = Math.max(0, item.need - (plan[item.id] ?? 0))
    if (!gap) continue
    cost += gap * item.weight
    short.push(`${item.label} (${gap} short)`)
    for (const key of ['budget', 'days', 'quality', 'trust'] as const) effects[key] += gap * (item.shortfall[key] ?? 0)
  }
  return { cost, effects, short }
}

export function allocate(mission: Mission, run: MissionRun, plan: Record<string, number>): MissionRun {
  const step = currentStep(mission, run)
  if (step.kind !== 'allocate' || run.stage !== 'step') return run
  const used = step.items.reduce((sum, i) => sum + (plan[i.id] ?? 0), 0)
  if (used > step.pool) return run
  const { cost, effects, short } = allocationCost(step, plan)
  const rating: Rating = cost <= step.goodCost ? 'best' : cost <= step.goodCost * 2 ? 'workable' : 'poor'
  if (rating === 'best') {
    effects.quality += 8
    effects.trust += 5
  }
  const lead = {
    best: 'The plan holds. The gaps are where they hurt least.',
    workable: 'The plan works, but some of the gaps are in places that people notice.',
    poor: 'The plan leaves gaps in work that the project depends on.',
  }[rating]
  return settle(mission, run, {
    stepId: step.id, title: step.title, rating, effects,
    choice: step.items.map((i) => `${i.label} ${plan[i.id] ?? 0}`).join(', '),
    outcome: short.length ? `${lead} Not fully covered: ${short.join(', ')}.` : lead,
    principle: step.principle, objective: step.objective,
  })
}

export function answer(mission: Mission, run: MissionRun, choiceId: string): MissionRun {
  const step = currentStep(mission, run)
  if (step.kind !== 'question' || run.stage !== 'step') return run
  const question = getQuestion(step.questionId)
  const ok = choiceId === question.correctId
  return settle(mission, run, {
    stepId: step.id, title: step.title, rating: ok ? 'best' : 'poor', effects: ok ? step.onCorrect : step.onIncorrect,
    choice: question.choices.find((c) => c.id === choiceId)?.text ?? '', outcome: question.explanation,
    objective: question.objective, questionId: question.id, choiceId,
  })
}

export function advance(mission: Mission, run: MissionRun): MissionRun {
  if (run.stage === 'briefing') return { ...run, stage: 'step' }
  if (run.stage !== 'result') return run
  if (run.collapsed || run.index + 1 >= mission.steps.length) return { ...run, stage: 'done' }
  return { ...run, stage: 'step', index: run.index + 1 }
}

export interface MissionOutcome {
  score: number
  passed: boolean
  tier: 'success' | 'partial' | 'failure'
  parts: { label: string; value: number; weight: number }[]
}

/** Cost and schedule count for 20 points each, quality and trust for 30 each. */
export function scoreRun(mission: Mission, run: MissionRun): MissionOutcome {
  const g = run.gauges
  const parts = [
    { label: 'Budget', value: Math.min(1, g.budget / mission.par.budget), weight: 20 },
    { label: 'Schedule', value: Math.min(1, g.days / mission.par.days), weight: 20 },
    { label: 'Quality', value: g.quality / 100, weight: 30 },
    { label: 'Trust', value: g.trust / 100, weight: 30 },
  ]
  const raw = Math.round(parts.reduce((sum, p) => sum + p.value * p.weight, 0))
  // A collapsed project never scores near a pass, however good the other gauges were.
  const score = run.collapsed ? Math.min(raw, mission.passScore - 25) : raw
  const passed = !run.collapsed && score >= mission.passScore
  const tier = passed ? 'success' : !run.collapsed && score >= mission.passScore - 20 ? 'partial' : 'failure'
  return { score, passed, tier, parts }
}
