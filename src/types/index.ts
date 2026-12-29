export type DomainId = 'fundamentals' | 'predictive' | 'agile' | 'ba'

export interface Domain {
  id: DomainId
  number: number
  name: string
  short: string
  /** Share of scored exam items, in percent. */
  weight: number
}

export interface Task {
  /** "domain.task", for example "1.2". */
  id: string
  domain: DomainId
  name: string
}

export interface Objective {
  /** "domain.task.objective", for example "1.2.5". */
  id: string
  task: string
  domain: DomainId
  name: string
  /** Short re-teaching note, shown when mastery is low. */
  teach: string
}

export type Difficulty = 1 | 2 | 3
export type QuestionType = 'concept' | 'scenario' | 'calculation'

export interface Choice {
  id: string
  text: string
  /** Why this option is right or wrong. */
  why: string
}

export interface Question {
  id: string
  domain: DomainId
  objective: string
  difficulty: Difficulty
  type: QuestionType
  text: string
  choices: Choice[]
  correctId: string
  explanation: string
}

/* ---------- Missions ---------- */

export type EnvironmentId = 'events' | 'software' | 'construction' | 'transformation'

export interface Environment {
  id: EnvironmentId
  name: string
  summary: string
}

/** Changes to the project gauges. Omitted keys do not change. */
export interface Effects {
  /** Reserve in dollars. Negative spends it. */
  budget?: number
  /** Schedule float in days. Negative uses it. */
  days?: number
  quality?: number
  trust?: number
}

export interface Gauges {
  budget: number
  days: number
  quality: number
  trust: number
}

export interface DecisionOption {
  id: string
  label: string
  rating: 'best' | 'workable' | 'poor'
  effects: Effects
  outcome: string
  flag?: string
}

interface StepBase {
  id: string
  title: string
  phase: string
}

export interface DecisionStep extends StepBase {
  kind: 'decision'
  objective: string
  situation: string
  options: DecisionOption[]
  principle: string
}

export interface EventStep extends StepBase {
  kind: 'event'
  situation: string
  /** The first variant whose flag was set is used. The last has no flag. */
  variants: { ifFlag?: string; text: string; effects: Effects }[]
}

export interface AllocateItem {
  id: string
  label: string
  detail: string
  need: number
  /** Effects for each unit short of the need. */
  shortfall: Effects
}

export interface AllocateStep extends StepBase {
  kind: 'allocate'
  objective: string
  situation: string
  unit: string
  pool: number
  /** Total weighted shortfall score that counts as a sound plan. */
  goodCost: number
  items: (AllocateItem & { weight: number })[]
  principle: string
}

export interface QuestionStep extends StepBase {
  kind: 'question'
  questionId: string
  onCorrect: Effects
  onIncorrect: Effects
}

export type MissionStep = DecisionStep | EventStep | AllocateStep | QuestionStep

export interface Mission {
  id: string
  kind: 'mission' | 'boss'
  environment: EnvironmentId
  title: string
  tagline: string
  difficulty: Difficulty
  estMinutes: number
  requires?: string
  briefing: string
  objectives: string[]
  scope: { included: string[]; excluded: string[] }
  stakeholders: { name: string; role: string; interest: string }[]
  budget: number
  timelineWeeks: number
  resources: string[]
  constraints: string[]
  start: Gauges
  /** Reserve and float at which the matching gauge counts as fully healthy. */
  par: { budget: number; days: number }
  passScore: number
  steps: MissionStep[]
  outcomes: { success: string; partial: string; failure: string }
}

/* ---------- Saved progress ---------- */

export type AttemptMode = 'training' | 'exam' | 'review' | 'mission'

export interface Attempt {
  q: string
  ok: boolean
  at: number
  mode: AttemptMode
  /** Milliseconds taken. */
  ms: number
}

/** Spaced repetition state for one question. */
export interface Card {
  box: number
  due: number
  lastOk: boolean
  lapses: number
}

export interface MissionRecord {
  best: number
  plays: number
  passed: boolean
  lastAt: number
}

export interface ExamRecord {
  at: number
  total: number
  correct: number
  ms: number
  byDomain: Record<DomainId, { total: number; correct: number }>
}

export type ActivityKind = 'training' | 'exam' | 'review' | 'mission' | 'boss'

export interface Activity {
  at: number
  kind: ActivityKind
  label: string
  /** 0 to 100. */
  score: number
  xp: number
}

export interface SaveData {
  version: number
  profile: { name: string; createdAt: number }
  xp: number
  streak: { current: number; best: number; lastDay: string }
  attempts: Attempt[]
  cards: Record<string, Card>
  missions: Record<string, MissionRecord>
  exams: ExamRecord[]
  activity: Activity[]
  readiness: { day: string; value: number }[]
  /** Challenge ids already paid out, by local day. */
  challenges: { day: string; done: string[] }
}
