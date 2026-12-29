import { DOMAINS } from '../content/eco'
import { bandFor, type Mastery } from '../engine/mastery'
import { BandTag, Meter, pct } from './ui'

/** Recent accuracy for each domain, with marks at the 60, 75 and 90 thresholds. */
export function DomainBars({ mastery }: { mastery: Mastery }) {
  return (
    <ul className="grid gap-4">
      {DOMAINS.map((d) => {
        const stat = mastery.domains[d.id]
        return (
          <li key={d.id}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium">{d.short}</span>
              <span className="tnum text-lg font-semibold">{pct(stat.accuracy)}</span>
            </div>
            <div className="relative">
              <Meter value={(stat.accuracy ?? 0) * 100} label={`${d.short} accuracy`} className="h-3" />
              {[60, 75, 90].map((t) => (
                <span key={t} aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-panel" style={{ left: `${t}%` }} />
              ))}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span className="tnum">{d.weight}% of exam · {stat.covered} of {stat.objectives} objectives practiced</span>
              <BandTag band={bandFor(stat.accuracy)} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
