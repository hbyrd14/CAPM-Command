import { ArrowRight, Check, Flame } from 'lucide-react'
import { useMemo } from 'react'
import { CampaignBoard } from '../components/CampaignBoard'
import { DomainBars } from '../components/DomainBars'
import { ReadinessChart } from '../components/ReadinessChart'
import { ResumeBar } from '../components/ResumeBar'
import { Button, Meter, Panel, cx, pct, plural, shortDate } from '../components/ui'
import { MISSIONS } from '../content/missions'
import { weakObjectives } from '../engine/mastery'
import { dailyChallenges } from '../engine/progress'
import { levelInfo, liveStreak, XP } from '../engine/progression'
import { recommend } from '../engine/recommend'
import { usePlayer } from '../state/GameContext'
import { go } from '../state/router'
import { useStart } from '../state/useSessions'
import { openMission } from './Career'

export function Dashboard() {
  const { save, mastery, queue } = usePlayer()
  const start = useStart()
  const now = Date.now()
  const level = levelInfo(save.xp)
  const streak = liveStreak(save.streak, now)
  const next = useMemo(() => recommend(save, mastery, queue, Date.now()), [save, mastery, queue])
  const weak = weakObjectives(mastery).slice(0, 4)
  const challenges = dailyChallenges(save, now)
  const recent = save.activity.slice(-5).reverse()
  const passed = MISSIONS.filter((m) => save.missions[m.id]?.passed).length

  const follow = () => {
    if (next.go === 'mission') openMission(next.missionId)
    else if (next.go === 'review') start.review(queue.missed.length ? 'missed' : 'due')
    else if (next.go === 'training') start.training({ domain: next.domain }, 10)
    else go('exam')
  }

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="text-4xl break-words">{save.profile.name}</h1>
          <p className="tnum mt-1 mb-2 flex flex-wrap justify-between gap-x-4 text-sm text-muted">
            <span>Level {level.level}, {level.title}</span>
            <span>{save.xp.toLocaleString('en-US')} XP, {level.toNext} to next level</span>
          </p>
          <Meter value={(level.into / level.span) * 100} label="Progress to next level" />
        </div>
        <dl className="grid grid-cols-3 gap-x-8">
          <Stat label="Study streak" value={plural(streak, 'day')} icon={streak > 0} />
          <Stat label="Accuracy" value={pct(mastery.overall)} />
          <Stat label="Missions" value={`${passed} of ${MISSIONS.length}`} />
        </dl>
      </header>

      <ResumeBar />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]">
        <section className="flex min-w-0 flex-col justify-between gap-8 rounded-lg bg-amber p-6 text-ground">
          <div>
            <h2 className="text-lg">Recommended next</h2>
            <p className="mt-3 font-display text-5xl leading-none font-semibold text-balance">{next.title}</p>
            <p className="mt-4 text-lg leading-snug">{next.reason}</p>
          </div>
          <Button look="dark" onClick={follow} className="self-start">{next.action} <ArrowRight size={18} aria-hidden="true" /></Button>
        </section>
        <Panel title="Campaign schedule" aside={`${plural(MISSIONS.length, 'mission')} available in Phase 1`}>
          <CampaignBoard onOpen={(m) => openMission(m.id)} />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Accuracy by domain" aside="Your last 40 answers in each. Marks at 60, 75 and 90%.">
          <DomainBars mastery={mastery} />
        </Panel>
        <Panel title="Exam readiness" aside="Internal estimate, not a PMI score">
            <div className="mb-4 flex items-end gap-4">
              <p className="tnum font-display text-6xl leading-none font-semibold">{mastery.readiness}</p>
              <p className="pb-1 text-sm text-muted">out of 100. It counts recent accuracy on all 60 objectives, weighted like the exam. Objectives you have not tried count as zero.</p>
            </div>
            <ReadinessChart data={save.readiness} />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Weak areas">
          {weak.length ? (
            <ul className="grid gap-2">
              {weak.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block">{o.name}</span>
                    <span className="tnum text-xs text-muted">{pct(mastery.objectives[o.id].accuracy)} on {plural(mastery.objectives[o.id].sample, 'recent answer')}</span>
                  </span>
                  <Button className="shrink-0" onClick={() => start.training({ objective: o.id }, 5)} aria-label={`Practice: ${o.name}`}>Practice</Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{save.attempts.length ? 'No objective is below 75% right now.' : 'Answer some questions, and the objectives that need work appear here.'}</p>
          )}
        </Panel>
        <Panel title="Recent performance">
          {recent.length ? (
            <ul className="grid gap-3">
              {recent.map((a) => (
                <li key={`${a.at}-${a.label}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1">
                  <span className="truncate">{a.label}</span>
                  <span className="tnum text-right font-semibold">{a.score}{a.kind === 'mission' || a.kind === 'boss' ? '' : '%'}</span>
                  <Meter value={a.score} tone="slate" label={`${a.label} score`} />
                  <span className="tnum text-right text-xs text-muted">{shortDate(a.at)} · +{a.xp} XP</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Finished missions, sessions and exams are listed here.</p>
          )}
        </Panel>
        <Panel title="Today’s challenges" aside={`${XP.challenge} XP each`}>
          <ul className="grid gap-3">
            {challenges.map((c) => {
              const done = c.progress >= c.goal
              return (
                <li key={c.id}>
                  <div className="mb-1 flex justify-between gap-3">
                    <span className={cx('flex items-center gap-2', done && 'text-good')}>{done && <Check size={16} aria-label="Done" />}{c.label}</span>
                    <span className="tnum text-muted">{c.progress}/{c.goal}</span>
                  </div>
                  <Meter value={(c.progress / c.goal) * 100} tone={done ? 'good' : 'amber'} label={c.label} />
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </>
  )
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="tnum flex items-center gap-1 font-display text-2xl font-semibold whitespace-nowrap">
        {icon && <Flame size={18} className="text-amber" aria-hidden="true" />}
        {value}
      </dd>
    </div>
  )
}
