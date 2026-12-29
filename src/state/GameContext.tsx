import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getMission } from '../content/missions'
import { QUESTIONS, hasQuestion } from '../content/questions'
import { computeMastery, reviewQueue, type Mastery, type ReviewQueue } from '../engine/mastery'
import { scoreRun, type MissionOutcome } from '../engine/mission'
import { logActivity, recordAnswers, recordExam, recordMission, type AnswerInput } from '../engine/progress'
import { levelInfo } from '../engine/progression'
import { loadSave, newSave, parseSave, readKey, SAVE_KEY, storeSave, writeKey } from '../engine/save'
import type { ExamRecord, SaveData } from '../types'
import { SESSION_KEYS, type Sessions } from './sessions'

const QUESTION_IDS = QUESTIONS.map((q) => q.id)

export interface Notice {
  id: number
  text: string
}

interface Game {
  save: SaveData | null
  mastery: Mastery
  queue: ReviewQueue
  sessions: Sessions
  notices: Notice[]
  /** False when the browser refuses to store progress. */
  canStore: boolean
  begin: (name: string) => void
  rename: (name: string) => void
  answer: (input: AnswerInput) => number
  finishQuiz: (mode: 'training' | 'review', label: string, score: number, xp: number) => void
  finishExam: (exam: ExamRecord, answers: AnswerInput[]) => number
  finishMission: (session: NonNullable<Sessions['mission']>) => { outcome: MissionOutcome; xp: number; previousBest?: number }
  setSession: <K extends keyof Sessions>(key: K, value: Sessions[K]) => void
  importSave: (raw: string) => void
  reset: () => void
}

const GameContext = createContext<Game | null>(null)

function readSession<K extends keyof Sessions>(key: K, valid: (s: NonNullable<Sessions[K]>) => boolean): Sessions[K] | null {
  const raw = readKey(SESSION_KEYS[key])
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    return parsed && valid(parsed) ? parsed : null
  } catch {
    return null
  }
}

function loadSessions(): Sessions {
  const known = (items: { id: string }[]) => items.length > 0 && items.every((i) => hasQuestion(i.id))
  return {
    quiz: readSession('quiz', (s) => known(s.items)),
    exam: readSession('exam', (s) => known(s.items)),
    mission: readSession('mission', (s) => Boolean(getMission(s.missionId))),
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState(loadSave)
  const [sessions, setSessions] = useState(loadSessions)
  const [notices, setNotices] = useState<Notice[]>([])
  const [canStore, setCanStore] = useState(true)
  // Actions read the latest save here, so that they can return XP right away.
  const latest = useRef(save)
  const noticeId = useRef(0)

  const notify = useCallback((text: string) => {
    const id = ++noticeId.current
    setNotices((list) => [...list, { id, text }].slice(-3))
    setTimeout(() => setNotices((list) => list.filter((n) => n.id !== id)), 4500)
  }, [])

  const commit = useCallback((next: SaveData) => {
    const before = latest.current
    latest.current = next
    setSave(next)
    setCanStore(storeSave(next))
    if (!before) return
    const level = levelInfo(next.xp)
    if (level.level > levelInfo(before.xp).level) notify(`Level ${level.level}: ${level.title}`)
    const done = before.challenges.day === next.challenges.day ? before.challenges.done : []
    for (const id of next.challenges.done) if (!done.includes(id)) notify('Daily challenge complete: +40 XP')
  }, [notify])

  // Another tab may have saved newer progress.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== SAVE_KEY && e.key !== null) return
      latest.current = loadSave()
      setSave(latest.current)
    }
    addEventListener('storage', onStorage)
    return () => removeEventListener('storage', onStorage)
  }, [])

  const setSession = useCallback<Game['setSession']>((key, value) => {
    setSessions((s) => ({ ...s, [key]: value }))
    writeKey(SESSION_KEYS[key], value ? JSON.stringify(value) : null)
  }, [])

  const actions = useMemo(() => {
    const current = () => latest.current ?? newSave('Player', Date.now())
    const clearSessions = () => {
      for (const key of ['quiz', 'exam', 'mission'] as const) setSession(key, null)
    }
    return {
      begin: (name: string) => commit(newSave(name, Date.now())),
      rename: (name: string) => commit({ ...current(), profile: { ...current().profile, name } }),
      answer: (input: AnswerInput) => {
        const r = recordAnswers(current(), [input], Date.now())
        commit(r.save)
        return r.xp
      },
      finishQuiz: (mode: 'training' | 'review', label: string, score: number, xp: number) =>
        commit(logActivity(current(), { at: Date.now(), kind: mode, label, score, xp })),
      finishExam: (exam: ExamRecord, answers: AnswerInput[]) => {
        const r = recordExam(current(), exam, answers)
        commit(r.save)
        return r.xp
      },
      finishMission: (session: NonNullable<Sessions['mission']>) => {
        const mission = getMission(session.missionId)!
        const outcome = scoreRun(mission, session)
        const previousBest = current().missions[mission.id]?.best
        const r = recordMission(current(), mission, outcome.score, outcome.passed, Date.now())
        commit(r.save)
        return { outcome, xp: r.xp, previousBest }
      },
      importSave: (raw: string) => {
        const next = parseSave(raw)
        clearSessions()
        latest.current = null
        commit(next)
      },
      reset: () => {
        clearSessions()
        writeKey(SAVE_KEY, null)
        latest.current = null
        setSave(null)
      },
    }
  }, [commit, setSession])

  const mastery = useMemo(() => computeMastery(save?.attempts ?? []), [save?.attempts])
  const queue = useMemo<ReviewQueue>(
    () => (save ? reviewQueue(save, mastery, QUESTION_IDS, Date.now()) : { missed: [], weak: [], due: [] }),
    [save, mastery],
  )

  const value = { save, mastery, queue, sessions, notices, canStore, setSession, ...actions }
  return <GameContext value={value}>{children}</GameContext>
}

export function useGame(): Game {
  const game = useContext(GameContext)
  if (!game) throw new Error('useGame needs a GameProvider')
  return game
}

/** For screens that only render once a player exists. */
export function usePlayer(): Game & { save: SaveData } {
  const game = useGame()
  if (!game.save) throw new Error('No player yet')
  return game as Game & { save: SaveData }
}
