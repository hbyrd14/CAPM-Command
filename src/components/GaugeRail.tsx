import type { Effects, Gauges, Mission } from '../types'
import { Meter, cx, money } from './ui'

const days = (n: number) => `${n} ${Math.abs(n) === 1 ? 'day' : 'days'}`

/** The four project gauges, with the change caused by the last step. */
export function GaugeRail({ mission, gauges, last }: { mission: Mission; gauges: Gauges; last?: Effects }) {
  const rows = [
    { key: 'budget', label: 'Reserve', text: money(gauges.budget), fill: (gauges.budget / mission.start.budget) * 100, format: money },
    { key: 'days', label: 'Schedule float', text: days(gauges.days), fill: (gauges.days / mission.start.days) * 100, format: days },
    { key: 'quality', label: 'Quality', text: String(gauges.quality), fill: gauges.quality, format: String },
    { key: 'trust', label: 'Stakeholder trust', text: String(gauges.trust), fill: gauges.trust, format: String },
  ] as const
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-lg bg-panel px-5 py-4 lg:grid-cols-4">
      {rows.map((r) => {
        const change = last?.[r.key] ?? 0
        const tone = r.fill < 30 ? 'risk' : r.fill < 55 ? 'amber' : 'good'
        return (
          <div key={r.key} className="min-w-0">
            <dt className="text-xs text-muted">{r.label}</dt>
            <dd className="mt-0.5 mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="tnum font-display text-2xl leading-none font-semibold">{r.text}</span>
              {change !== 0 && (
                <span className={cx('tnum animate-rise text-sm font-semibold', change > 0 ? 'text-good' : 'text-risk')}>
                  {change > 0 ? '+' : '−'}{r.format(Math.abs(change))}
                </span>
              )}
            </dd>
            <Meter value={r.fill} tone={tone} label={r.label} />
          </div>
        )
      })}
    </dl>
  )
}
