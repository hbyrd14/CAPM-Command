import { Flag, Lock, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Explanation, QuestionCard } from '../components/QuestionCard'
import { ResumeBar } from '../components/ResumeBar'
import { Button, Dialog, Meter, PageTitle, Panel, cx, plural, shortDate } from '../components/ui'
import { DOMAINS } from '../content/eco'
import { getQuestion } from '../content/questions'
import { bandFor } from '../engine/mastery'
import { canBuildExam, examBlueprint, examSeconds } from '../engine/questions'
import type { DomainId, ExamRecord } from '../types'
import { usePlayer } from '../state/GameContext'
import type { ExamSession } from '../state/sessions'
import { useStart } from '../state/useSessions'

const FORMATS = [
  { count: 15, name: 'Sprint' },
  { count: 30, name: 'Practice exam' },
  { count: 150, name: 'Full simulation' },
]

export function ExamScreen() {
  const { sessions } = usePlayer()
  const session = sessions.exam
  if (!session) return <Lobby />
  return session.result ? <Report session={session} result={session.result} /> : <Sitting session={session} />
}

function Lobby() {
  const { save } = usePlayer()
  const start = useStart()
  return (
    <>
      <PageTitle title="Exam">Timed practice at the pace of the real exam, 72 seconds a question. Domains are mixed by exam weight, and answers are explained at the end.</PageTitle>
      <ResumeBar />
      <div className="grid gap-4 lg:grid-cols-3">
        {FORMATS.map((f) => {
          const ready = canBuildExam(f.count)
          const mix = examBlueprint(f.count)
          return (
            <Panel key={f.count} title={f.name} aside={!ready && <span className="inline-flex items-center gap-1"><Lock size={14} aria-hidden="true" /> Phase 5</span>}>
              <p className="tnum font-display text-5xl leading-none font-semibold">{f.count}<span className="text-xl text-muted"> questions, {examSeconds(f.count) / 60} minutes</span></p>
              <ul className="my-5 grid gap-1 text-sm">
                {DOMAINS.map((d) => <li key={d.id} className="flex justify-between"><span className="text-muted">{d.short}</span><span className="tnum">{mix[d.id]}</span></li>)}
              </ul>
              {ready
                ? <Button look="primary" onClick={() => start.exam(f.count)}>Start the clock</Button>
                : <p className="text-sm text-muted">Opens when the question bank is large enough to fill it without repeats.</p>}
            </Panel>
          )
        })}
      </div>
      {save.exams.length > 0 && (
        <Panel title="Past exams" className="mt-4">
          <ul className="grid gap-3">
            {save.exams.slice(-8).reverse().map((e) => {
              const score = Math.round((e.correct / e.total) * 100)
              return (
                <li key={e.at} className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-4">
                  <span className="text-sm text-muted">{shortDate(e.at)}</span>
                  <Meter value={score} tone="slate" label={`Exam score ${score}%`} />
                  <span className="tnum">{score}% <span className="text-sm text-muted">({e.correct} of {e.total})</span></span>
                </li>
              )
            })}
          </ul>
        </Panel>
      )}
    </>
  )
}

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const parts = [Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0'))
  return s >= 3600 ? `${Math.floor(s / 3600)}:${parts.join(':')}` : parts.join(':')
}

function grade(session: ExamSession, now: number): ExamRecord {
  const byDomain = Object.fromEntries(DOMAINS.map((d) => [d.id, { total: 0, correct: 0 }])) as Record<DomainId, { total: number; correct: number }>
  let correct = 0
  session.items.forEach((item, i) => {
    const q = getQuestion(item.id)
    byDomain[q.domain].total++
    if (session.answers[i] === q.correctId) {
      byDomain[q.domain].correct++
      correct++
    }
  })
  return { at: now, total: session.items.length, correct, byDomain, ms: Math.min(now, session.deadline) - session.startedAt }
}

function Sitting({ session }: { session: ExamSession }) {
  const { setSession, finishExam } = usePlayer()
  const [now, setNow] = useState(() => Date.now())
  const [confirming, setConfirming] = useState(false)
  const openedAt = useRef(Date.now())
  const submitted = useRef(false)
  const { index, items, answers, flagged } = session
  const answered = Object.keys(answers).length
  const left = session.deadline - now

  /** Adds the time since this question was opened. */
  const withTime = (): ExamSession => {
    const at = Date.now()
    const spent = { ...session.spent, [index]: (session.spent[index] ?? 0) + (at - openedAt.current) }
    openedAt.current = at
    return { ...session, spent }
  }
  const open = (i: number) => setSession('exam', { ...withTime(), index: i })
  const submit = () => {
    if (submitted.current) return
    submitted.current = true
    const final = withTime()
    const result = grade(final, Date.now())
    // Blank questions lower the exam score, but they are not wrong answers to learn from.
    const xp = finishExam(result, final.items.flatMap((item, i) =>
      final.answers[i] ? [{ q: item.id, ok: final.answers[i] === getQuestion(item.id).correctId, ms: final.spent[i] ?? 0, mode: 'exam' as const }] : []))
    setSession('exam', { ...final, result, xp })
    scrollTo(0, 0)
  }

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (left <= 0) submit()
  })

  const isFlagged = flagged.includes(index)
  return (
    <>
      <header className="sticky top-0 z-10 -mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 bg-ground px-4 py-3">
        <h1 className="tnum text-2xl">Question {index + 1} of {items.length}</h1>
        <div className="flex items-center gap-4">
          <p role="timer" className={cx('tnum flex items-center gap-2 font-display text-3xl font-semibold', left < 120_000 && 'text-risk')}><Timer size={22} aria-label="Time left" />{clock(left)}</p>
          <Button onClick={() => setConfirming(true)}>Submit</Button>
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <section className="rounded-lg bg-panel p-5 sm:p-7">
          <QuestionCard key={index} served={items[index]} picked={answers[index] ?? null} hideObjective onPick={(id) => setSession('exam', { ...session, answers: { ...answers, [index]: id } })} />
          <div className="mt-6 flex flex-wrap gap-2">
            <Button disabled={index === 0} onClick={() => open(index - 1)}>Previous</Button>
            {index + 1 < items.length
              ? <Button look="primary" onClick={() => open(index + 1)}>Next</Button>
              : <Button look="primary" onClick={() => setConfirming(true)}>Finish</Button>}
            <Button aria-pressed={isFlagged} look={isFlagged ? 'active' : 'plain'} className="ml-auto" onClick={() => setSession('exam', { ...session, flagged: isFlagged ? flagged.filter((i) => i !== index) : [...flagged, index] })}>
              <Flag size={16} aria-hidden="true" /> {isFlagged ? 'Flagged' : 'Flag'}
            </Button>
          </div>
        </section>
        <nav aria-label="Questions" className="self-start rounded-lg bg-panel p-4">
          <p className="tnum mb-3 text-sm text-muted">{answered} answered{flagged.length > 0 && `, ${flagged.length} flagged`}</p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5 lg:grid-cols-5 lg:gap-1">
            {items.map((_, i) => (
              <button
                key={i} type="button" onClick={() => open(i)} aria-current={i === index ? 'true' : undefined}
                aria-label={`Question ${i + 1}${answers[i] ? ', answered' : ''}${flagged.includes(i) ? ', flagged' : ''}`}
                className={cx('tnum relative min-h-11 rounded text-sm font-medium lg:min-h-9', answers[i] ? 'bg-line' : 'bg-ground text-muted', i === index && 'ring-2 ring-amber')}
              >
                {i + 1}
                {flagged.includes(i) && <span aria-hidden="true" className="absolute top-1 right-1 size-2 rounded-full bg-amber" />}
              </button>
            ))}
          </div>
        </nav>
      </div>
      {confirming && (
        <Dialog title="Submit your exam?" onClose={() => setConfirming(false)}>
          <p className="text-muted">{answered < items.length ? `${plural(items.length - answered, 'question')} without an answer will count as incorrect.` : 'You have answered every question.'}</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button onClick={() => setConfirming(false)}>Keep working</Button>
            <Button look="primary" onClick={submit}>Submit exam</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}

function Report({ session, result }: { session: ExamSession; result: ExamRecord }) {
  const { setSession } = usePlayer()
  const [onlyMissed, setOnlyMissed] = useState(true)
  const score = Math.round((result.correct / result.total) * 100)
  const answered = Object.keys(session.answers).length
  const pace = answered ? Math.round(Object.values(session.spent).reduce((a, b) => a + b, 0) / answered / 1000) : 0
  const rows = session.items
    .map((item, i) => ({ item, i, ok: session.answers[i] === getQuestion(item.id).correctId }))
    .filter((r) => !onlyMissed || !r.ok)
  return (
    <>
      <section className="grid gap-8 rounded-lg bg-panel p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h1 className="text-3xl">Exam result</h1>
          <p className="tnum mt-3 font-display text-8xl leading-none font-semibold">{score}%</p>
          <p className="tnum mt-3 text-lg">{result.correct} of {result.total} correct in {clock(result.ms)}</p>
          <p className="tnum text-muted">{pace} seconds per answered question. The exam allows 72. +{session.xp} XP</p>
          <p className="mt-4 max-w-md text-sm text-muted">PMI does not publish a passing percentage, so read this as practice, not as a prediction.</p>
          <Button look="primary" className="mt-6" onClick={() => { setSession('exam', null); scrollTo(0, 0) }}>Close report</Button>
        </div>
        <ul className="grid content-start gap-5">
          {DOMAINS.map((d) => {
            const r = result.byDomain[d.id]
            const accuracy = r.total ? r.correct / r.total : null
            return (
              <li key={d.id}>
                <div className="mb-1.5 flex justify-between gap-3"><span>{d.short}</span><span className="tnum">{r.correct} of {r.total}</span></div>
                <Meter value={(accuracy ?? 0) * 100} label={`${d.short} result`} className="h-3" />
                <p className="mt-1 text-xs text-muted">{bandFor(accuracy).label}</p>
              </li>
            )
          })}
        </ul>
      </section>
      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">{onlyMissed ? `${rows.length} to learn from` : 'All questions'}</h2>
        <Button aria-pressed={!onlyMissed} onClick={() => setOnlyMissed(!onlyMissed)}>{onlyMissed ? 'Show all questions' : 'Show only missed'}</Button>
      </div>
      <div className="grid gap-4">
        {rows.map(({ item, i, ok }) => (
          <section key={item.id} aria-label={`Question ${i + 1}`} className="rounded-lg bg-panel p-5 sm:p-7">
            <p className="tnum mb-2 font-semibold">Question {i + 1}{!session.answers[i] && <span className="font-normal text-muted">, not answered</span>}</p>
            <QuestionCard served={item} picked={session.answers[i] ?? null} onPick={() => {}} revealed />
            <Explanation questionId={item.id} ok={ok} />
          </section>
        ))}
        {rows.length === 0 && <p className="text-lg text-muted">Every answer was correct.</p>}
      </div>
    </>
  )
}
