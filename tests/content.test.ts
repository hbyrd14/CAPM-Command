import { describe, expect, it } from 'vitest'
import { DOMAINS, OBJECTIVES, TASKS, getObjective } from '../src/content/eco'
import { MISSIONS } from '../src/content/missions'
import { QUESTIONS, getQuestion } from '../src/content/questions'

describe('curriculum', () => {
  it('matches the exam outline', () => {
    expect(DOMAINS.map((d) => d.weight)).toEqual([36, 17, 20, 27])
    expect(TASKS).toHaveLength(19)
    expect(OBJECTIVES).toHaveLength(60)
  })
})

describe('question bank', () => {
  it('covers every objective', () => {
    const covered = new Set(QUESTIONS.map((q) => q.objective))
    expect(OBJECTIVES.filter((o) => !covered.has(o.id))).toEqual([])
  })
  it('has unique ids and complete options', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length)
    for (const q of QUESTIONS) {
      expect(q.choices, q.id).toHaveLength(4)
      expect(new Set(q.choices.map((c) => c.text)).size, q.id).toBe(4)
      expect(q.choices.every((c) => c.text && c.why), q.id).toBe(true)
      expect(q.choices.filter((c) => c.id === q.correctId), q.id).toHaveLength(1)
      expect(q.explanation.length, q.id).toBeGreaterThan(60)
    }
  })
  it('never refers to options by letter, because they are shuffled', () => {
    for (const q of QUESTIONS) {
      expect([q.explanation, ...q.choices.map((c) => c.why)].join(' '), q.id).not.toMatch(/\b(option|answer|choice) [A-D]\b/i)
    }
  })
  it('does not give the answer away by length', () => {
    const longest = QUESTIONS.filter((q) => {
      const right = q.choices.find((c) => c.id === q.correctId)!.text.length
      return q.choices.every((c) => c.id === q.correctId || c.text.length < right)
    })
    expect(longest.length / QUESTIONS.length).toBeLessThan(0.45)
  })
})

describe('missions', () => {
  it('are well formed', () => {
    for (const m of MISSIONS) {
      const flags = new Set(m.steps.flatMap((s) => (s.kind === 'decision' ? s.options.flatMap((o) => o.flag ?? []) : [])))
      expect(new Set(m.steps.map((s) => s.id)).size).toBe(m.steps.length)
      if (m.requires) expect(MISSIONS.some((x) => x.id === m.requires)).toBe(true)
      for (const s of m.steps) {
        if (s.kind === 'question') getQuestion(s.questionId)
        if (s.kind === 'decision' || s.kind === 'allocate') getObjective(s.objective)
        if (s.kind === 'decision') expect(s.options.filter((o) => o.rating === 'best')).toHaveLength(1)
        if (s.kind === 'allocate') expect(s.items.reduce((n, i) => n + i.need, 0)).toBeGreaterThan(s.pool)
        if (s.kind === 'event') {
          expect(s.variants.at(-1)!.ifFlag).toBeUndefined()
          for (const v of s.variants) if (v.ifFlag) expect(flags.has(v.ifFlag), v.ifFlag).toBe(true)
        }
      }
    }
  })
})
