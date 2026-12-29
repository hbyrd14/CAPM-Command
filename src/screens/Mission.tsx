import { AlertTriangle, ArrowRight, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { GaugeRail } from '../components/GaugeRail'
import { QuestionCard } from '../components/QuestionCard'
import { Button, Meter, Panel, cx, money, plural } from '../components/ui'
import { getObjective } from '../content/eco'
import { getMission } from '../content/missions'
import { getQuestion } from '../content/questions'
import * as engine from '../engine/mission'
import type { AllocateStep, DecisionStep, Mission, QuestionStep } from '../types'
import { usePlayer } from '../state/GameContext'
import { go } from '../state/router'
import type { MissionSession } from '../state/sessions'
import { useStart } from '../state/useSessions'
import { serve } from '../engine/questions'
import { makeRng } from '../engine/random'

const RATING = {
  best: { text: 'Strong call', tone: 'text-good' },
  workable: { text: 'Workable', tone: 'text-amber' },
  poor: { text: 'Costly', tone: 'text-risk' },
  event: { text: 'What happened', tone: 'text-slate' },
}

export function MissionScreen() {
  const { sessions, setSession, finishMission } = usePlayer()
  const run = sessions.mission
  const mission = run && getMission(run.missionId)
  if (!run || !mission) {
    return (
      <Panel title="No mission is running">
        <Button look="primary" onClick={() => go('career')}>Go to Career</Button>
      </Panel>
    )
  }

  const update = (next: engine.MissionRun) => setSession('mission', next)
  const proceed = () => {
    const next = engine.advance(mission, run)
    if (next === run) return
    if (next.stage === 'done') {
      const { xp, previousBest } = finishMission(next)
      setSession('mission', { ...next, xp, previousBest })
    } else update(next)
    scrollTo(0, 0)
  }

  if (run.stage === 'briefing') return <Briefing mission={mission} onStart={proceed} />
  if (run.stage === 'done') return <Debrief mission={mission} run={run} />

  const step = engine.currentStep(mission, run)
  const last = run.stage === 'result' ? run.log.at(-1) : undefined
  return (
    <>
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl">{mission.title}</h1>
        <p className="tnum text-sm text-muted">{step.phase} · step {run.index + 1} of {mission.steps.length}</p>
      </header>
      <GaugeRail mission={mission} gauges={run.gauges} last={last?.effects} />
      <section key={step.id} className="mt-4 animate-rise rounded-lg bg-panel p-5 sm:p-7">
        <h2 className="flex items-center gap-2 text-2xl">
          {step.kind === 'event' && <AlertTriangle size={22} className="shrink-0 text-risk" aria-label="Unexpected event" />}
          {step.title}
        </h2>
        {'situation' in step && <p className="mt-3 max-w-[70ch] text-lg leading-relaxed">{step.situation}</p>}
        <div className="mt-6">
          {last ? (
            <Result result={last} run={run} step={step.kind === 'question' ? step : undefined} onNext={proceed} ending={run.collapsed || run.index + 1 === mission.steps.length} />
          ) : step.kind === 'decision' ? (
            <Decision step={step} run={run} onPick={(id) => update(engine.decide(mission, run, id))} />
          ) : step.kind === 'allocate' ? (
            <Allocate step={step} onSubmit={(plan) => update(engine.allocate(mission, run, plan))} />
          ) : step.kind === 'question' ? (
            <MissionQuestion key={step.id} step={step} run={run} onAnswer={(id) => update(engine.answer(mission, run, id))} />
          ) : (
            <Button look="primary" onClick={() => update(engine.resolveEvent(mission, run))}>See how it plays out</Button>
          )}
        </div>
      </section>
    </>
  )
}

function Briefing({ mission, onStart }: { mission: Mission; onStart: () => void }) {
  const boss = mission.kind === 'boss'
  return (
    <>
      <section className={cx('rounded-lg p-6 sm:p-8', boss ? 'bg-risk-deep' : 'bg-panel')}>
        <h1 className="text-5xl">{mission.title}</h1>
        <p className="mt-4 max-w-[70ch] text-lg leading-relaxed">{mission.briefing}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button look="primary" onClick={onStart}>Begin <ArrowRight size={18} aria-hidden="true" /></Button>
          <Button look={boss ? 'dark' : 'plain'} onClick={() => go('career')}>Back to Career</Button>
        </div>
      </section>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Objectives"><List items={mission.objectives} /></Panel>
        <Panel title="In scope"><List items={mission.scope.included} /></Panel>
        <Panel title="Out of scope"><List items={mission.scope.excluded} /></Panel>
        <Panel title="Stakeholders" className="lg:col-span-2">
          <ul className="grid gap-4 sm:grid-cols-2">
            {mission.stakeholders.map((s) => (
              <li key={s.name}>
                <p className="font-semibold">{s.name}</p>
                <p className="text-sm text-muted">{s.role}</p>
                <p className="mt-1 text-sm">{s.interest}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Budget and timeline">
          <dl className="grid gap-3">
            {[
              ['Project budget', money(mission.budget)],
              ['Your reserve', money(mission.start.budget)],
              ['Timeline', plural(mission.timelineWeeks, 'week')],
              ['Schedule float', plural(mission.start.days, 'day')],
              ['Score to pass', String(mission.passScore)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="tnum font-semibold">{v}</dd></div>
            ))}
          </dl>
        </Panel>
        <Panel title="Resources"><List items={mission.resources} /></Panel>
        <Panel title="Constraints" className="lg:col-span-2"><List items={mission.constraints} /></Panel>
      </div>
    </>
  )
}

function List({ items }: { items: string[] }) {
  return <ul className="grid list-disc gap-2 pl-5 marker:text-amber">{items.map((i) => <li key={i}>{i}</li>)}</ul>
}

function Decision({ step, run, onPick }: { step: DecisionStep; run: MissionSession; onPick: (id: string) => void }) {
  const order = engine.optionOrder(step.options.map((o) => o.id), run)
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {order.map((id) => (
        <button key={id} type="button" onClick={() => onPick(id)} className="flex min-h-14 items-start rounded-md bg-raised p-4 text-left text-lg leading-snug font-medium transition-colors hover:bg-amber hover:text-ground">
          {step.options.find((o) => o.id === id)!.label}
        </button>
      ))}
    </div>
  )
}

function Allocate({ step, onSubmit }: { step: AllocateStep; onSubmit: (plan: Record<string, number>) => void }) {
  const [plan, setPlan] = useState<Record<string, number>>({})
  const used = step.items.reduce((n, i) => n + (plan[i.id] ?? 0), 0)
  const left = step.pool - used
  const change = (id: string, by: number) => setPlan((p) => ({ ...p, [id]: (p[id] ?? 0) + by }))
  return (
    <div>
      <p className="tnum mb-3 text-lg" aria-live="polite"><span className="font-display text-3xl font-semibold text-amber">{left}</span> of {step.pool} {step.unit} left to assign</p>
      <ul className="grid gap-2">
        {step.items.map((item) => {
          const value = plan[item.id] ?? 0
          return (
            <li key={item.id} className="grid items-center gap-x-5 gap-y-3 rounded-md bg-raised p-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]">
              <div>
                <p className="font-semibold">{item.label}</p>
                <p className="text-sm text-muted">{item.detail}</p>
              </div>
              <div>
                <p className="tnum mb-1.5 text-sm text-muted">{value} of {item.need} needed</p>
                <Meter value={(value / item.need) * 100} tone={value === item.need ? 'good' : 'amber'} label={`${item.label} coverage`} className="bg-ground" />
              </div>
              <div className="flex gap-2">
                <Button look="dark" className="px-3" disabled={value === 0} onClick={() => change(item.id, -1)} aria-label={`Remove one from ${item.label}`}><Minus size={18} /></Button>
                <Button look="dark" className="px-3" disabled={left === 0 || value === item.need} onClick={() => change(item.id, 1)} aria-label={`Add one to ${item.label}`}><Plus size={18} /></Button>
              </div>
            </li>
          )
        })}
      </ul>
      <Button look="primary" className="mt-4" disabled={left > 0} onClick={() => onSubmit(plan)}>
        {left > 0 ? `Assign ${left} more` : 'Commit the plan'}
      </Button>
    </div>
  )
}

function questionServed(step: QuestionStep, run: MissionSession) {
  return serve([step.questionId], makeRng(run.seed + run.index))[0]
}

function MissionQuestion({ step, run, onAnswer }: { step: QuestionStep; run: MissionSession; onAnswer: (id: string) => void }) {
  const { answer } = usePlayer()
  const [picked, setPicked] = useState<string | null>(null)
  const [servedAt] = useState(() => Date.now())
  const sent = useRef(false)
  const submit = () => {
    if (!picked || sent.current) return
    sent.current = true
    answer({ q: step.questionId, ok: picked === getQuestion(step.questionId).correctId, ms: Date.now() - servedAt, mode: 'mission' })
    onAnswer(picked)
  }
  return (
    <>
      <QuestionCard served={questionServed(step, run)} picked={picked} onPick={setPicked} />
      <Button look="primary" className="mt-5" disabled={!picked} onClick={submit}>Answer</Button>
    </>
  )
}

function Result({ result, run, step, onNext, ending }: { result: engine.StepResult; run: MissionSession; step?: QuestionStep; onNext: () => void; ending: boolean }) {
  const next = useRef<HTMLButtonElement>(null)
  useEffect(() => next.current?.focus({ preventScroll: true }), [])
  const rating = RATING[result.rating]
  const served = step && questionServed(step, run)
  return (
    <div className="animate-rise" role="status">
      {served ? (
        <QuestionCard served={served} picked={result.choiceId ?? null} onPick={() => {}} revealed />
      ) : (
        result.choice && <p className="mb-4 max-w-[70ch] rounded-md bg-raised p-4 font-medium">{result.choice}</p>
      )}
      <div className={cx('rounded-md bg-ground p-5', served && 'mt-4')}>
        <p className={cx('font-semibold', rating.tone)}>{step ? (result.rating === 'best' ? 'Correct' : 'Not this time') : rating.text}</p>
        <p className="mt-1 max-w-[70ch] text-lg">{result.outcome}</p>
        {result.principle && <p className="mt-4 max-w-[70ch] text-muted"><span className="font-semibold text-ink">Principle. </span>{result.principle}</p>}
      </div>
      {run.collapsed && <p className="mt-4 rounded-md bg-risk-deep p-4 font-semibold">A gauge has reached zero. The project stops here.</p>}
      <Button ref={next} look="primary" className="mt-5" onClick={onNext}>{ending ? 'See the outcome' : 'Continue'} <ArrowRight size={18} aria-hidden="true" /></Button>
    </div>
  )
}

function Debrief({ mission, run }: { mission: Mission; run: MissionSession }) {
  const start = useStart()
  const outcome = engine.scoreRun(mission, run)
  const improved = run.previousBest !== undefined && outcome.score > run.previousBest
  const heading = { success: 'Mission passed', partial: 'Close, but not a pass', failure: 'Mission failed' }[outcome.tier]
  const lessons = run.log.filter((r) => r.rating !== 'event')
  return (
    <>
      <section className={cx('rounded-lg p-6 sm:p-8', outcome.passed ? 'bg-good-deep' : 'bg-risk-deep')}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 flex-1 basis-80">
            <p className="text-lg">{mission.title}</p>
            <h1 className="text-5xl">{heading}</h1>
          </div>
          <p className="tnum font-display text-7xl leading-none font-semibold">{outcome.score}<span className="text-2xl text-muted"> / 100</span></p>
        </div>
        <p className="mt-5 max-w-[70ch] text-lg leading-relaxed">{mission.outcomes[outcome.tier]}</p>
        <p className="tnum mt-4 font-semibold">
          +{run.xp ?? 0} XP{improved && ` for beating your best score of ${run.previousBest}`}{run.previousBest !== undefined && !improved && `. Your best is still ${run.previousBest}`}
          <span className="font-normal text-muted"> · {mission.passScore} needed to pass</span>
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button look="primary" onClick={() => go('dashboard')}>Back to dashboard</Button>
          <Button look="dark" onClick={() => start.mission(mission.id)}>Play again</Button>
        </div>
      </section>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Panel title="How the score adds up" className="self-start">
          <ul className="grid gap-4">
            {outcome.parts.map((p) => (
              <li key={p.label}>
                <div className="mb-1 flex justify-between"><span>{p.label}</span><span className="tnum text-muted">{Math.round(p.value * p.weight)} of {p.weight}</span></div>
                <Meter value={p.value * 100} tone={p.value < 0.5 ? 'risk' : p.value < 0.75 ? 'amber' : 'good'} label={p.label} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Learning review">
          <ol className="grid gap-5">
            {lessons.map((r) => (
              <li key={r.stepId}>
                <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-semibold">{r.title}</span>
                  <span className={cx('text-sm font-semibold', RATING[r.rating].tone)}>{r.questionId ? (r.rating === 'best' ? 'Correct' : 'Missed') : RATING[r.rating].text}</span>
                </p>
                <p className="mt-1 max-w-[70ch] text-muted">{r.principle ?? r.outcome}</p>
                {r.objective && <p className="mt-1 text-xs text-muted">Objective {r.objective}: {getObjective(r.objective).name}</p>}
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  )
}
