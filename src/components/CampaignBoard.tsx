import { Check, Lock, Play, Swords } from 'lucide-react'
import { ENVIRONMENTS, MISSIONS } from '../content/missions'
import { isUnlocked } from '../engine/progress'
import type { Mission } from '../types'
import { usePlayer } from '../state/GameContext'
import { cx } from './ui'

const PLANNED = 4

/**
 * The campaign as a schedule: one lane for each environment, with missions
 * linked like activities in a network diagram.
 */
export function CampaignBoard({ onOpen }: { onOpen: (mission: Mission) => void }) {
  const { save } = usePlayer()
  return (
    <div className="grid gap-5">
      {ENVIRONMENTS.map((env) => {
        const missions = MISSIONS.filter((m) => m.environment === env.id)
        const open = missions.length > 0
        return (
          <div key={env.id} className="grid gap-2">
            <p className={cx('text-sm font-semibold', !open && 'text-muted')}>
              {env.name}
              {!open && <span className="font-normal"> · planned for Phase 3</span>}
            </p>
            {open ? (
              <ol className="grid gap-2 sm:grid-cols-4 sm:gap-0">
                {missions.map((m, i) => {
                  const record = save.missions[m.id]
                  const unlocked = isUnlocked(save, m)
                  const state = record?.passed ? 'done' : unlocked ? 'open' : 'locked'
                  const Icon = state === 'done' ? Check : state === 'locked' ? Lock : m.kind === 'boss' ? Swords : Play
                  return (
                    <li key={m.id} className="flex min-w-0 items-center">
                      {i > 0 && <span aria-hidden="true" className={cx('hidden h-0.5 w-3 shrink-0 sm:block', state === 'locked' ? 'bg-line' : 'bg-amber')} />}
                      <button
                        type="button"
                        onClick={() => onOpen(m)}
                        className={cx(
                          'flex h-full min-h-16 w-full min-w-0 items-center gap-3 rounded-md px-3 py-2 text-left transition-colors sm:min-h-28 sm:flex-col sm:items-start sm:justify-between',
                          state === 'done' && 'bg-good-deep hover:brightness-125',
                          state === 'open' && 'bg-amber text-ground hover:bg-[#ffb840]',
                          state === 'locked' && 'bg-raised text-muted hover:bg-line',
                        )}
                      >
                        <Icon size={20} aria-hidden="true" className={cx('shrink-0', state === 'done' && 'text-good')} />
                        <span className="min-w-0">
                          <span className="block leading-tight font-semibold">{m.title}</span>
                          <span className="tnum block text-xs">
                            {state === 'done' ? `Best score ${record.best}` : state === 'locked' ? 'Locked' : record ? `Best ${record.best}, need ${m.passScore}` : 'Ready'}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <div aria-hidden="true" className="flex items-center">
                {Array.from({ length: PLANNED }, (_, i) => (
                  <span key={i} className="flex flex-1 items-center">
                    {i > 0 && <span className="h-px w-3 bg-line" />}
                    <span className="h-3 flex-1 rounded-sm border border-dashed border-line" />
                  </span>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
