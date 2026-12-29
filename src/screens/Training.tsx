import { useState } from 'react'
import { ResumeBar } from '../components/ResumeBar'
import { BandTag, Button, PageTitle, cx, pct } from '../components/ui'
import { DOMAINS, OBJECTIVES, TASKS } from '../content/eco'
import { bandFor } from '../engine/mastery'
import { questionsFor } from '../engine/questions'
import type { DomainId } from '../types'
import { usePlayer } from '../state/GameContext'
import { useStart } from '../state/useSessions'

const LENGTHS = [5, 10, 20]

export function Training() {
  const { mastery } = usePlayer()
  const start = useStart()
  const [length, setLength] = useState(10)
  const [open, setOpen] = useState<DomainId>('fundamentals')
  const domain = DOMAINS.find((d) => d.id === open)!
  const stat = mastery.domains[open]
  const count = Math.min(length, questionsFor({ domain: open }).length)

  return (
    <>
      <PageTitle title="Training">Pick a domain or a single objective. Questions you missed, never saw or are weak on come first, and each answer is explained.</PageTitle>
      <ResumeBar />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-panel p-4">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="float-left mr-3 text-muted">Session length</legend>
          {LENGTHS.map((n) => (
            <Button key={n} aria-pressed={n === length} onClick={() => setLength(n)} look={n === length ? 'active' : 'plain'} className="min-w-12">{n}</Button>
          ))}
        </fieldset>
        <Button look="primary" onClick={() => start.training({}, length)}>Train on all domains</Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
        <div role="tablist" aria-label="Domains" className="grid content-start gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {DOMAINS.map((d) => (
            <button
              key={d.id} type="button" role="tab" id={`tab-${d.id}`} aria-selected={d.id === open} aria-controls="domain-panel" onClick={() => setOpen(d.id)}
              className={cx('rounded-lg p-4 text-left transition-colors', d.id === open ? 'bg-amber-deep ring-1 ring-amber' : 'bg-panel hover:bg-raised')}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-semibold">{d.short}</span>
                <span className="tnum text-sm">{pct(mastery.domains[d.id].accuracy)}</span>
              </span>
              <span className="tnum text-sm text-muted">{d.weight}% of the exam</span>
            </button>
          ))}
        </div>
        <section role="tabpanel" id="domain-panel" aria-labelledby={`tab-${open}`} className="min-w-0 rounded-lg bg-panel p-5">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              <h2 className="text-2xl">{domain.name}</h2>
              <p className="mt-1 text-sm text-muted">{bandFor(stat.accuracy).advice}</p>
            </div>
            <Button look="primary" onClick={() => start.training({ domain: open }, length)}>Train {count} questions</Button>
          </div>
          {TASKS.filter((t) => t.domain === open).map((t) => (
            <div key={t.id} className="mb-6 last:mb-0">
              <h3 className="mb-1 text-lg text-amber">{t.name}</h3>
              <ul className="divide-y divide-line/60">
                {OBJECTIVES.filter((o) => o.task === t.id).map((o) => {
                  const own = mastery.objectives[o.id]
                  return (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                      <span className="min-w-0 flex-1 basis-60">{o.name}</span>
                      <span className="flex items-center gap-3">
                        {own.accuracy !== null && <span className="tnum text-sm">{pct(own.accuracy)}</span>}
                        <BandTag band={bandFor(own.accuracy)} />
                        <Button onClick={() => start.training({ objective: o.id }, length)} aria-label={`Practice: ${o.name}`}>Practice</Button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
