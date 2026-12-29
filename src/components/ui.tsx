import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { BANDS, type Band } from '../engine/mastery'

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

export function pct(value: number | null): string {
  return value === null ? 'No data' : `${Math.round(value * 100)}%`
}

export function money(n: number): string {
  const abs = `$${Math.abs(Math.round(n)).toLocaleString('en-US')}`
  return n < 0 ? `−${abs}` : abs
}

export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

export function shortDate(at: number): string {
  return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

type ButtonProps = ComponentProps<'button'> & { look?: 'primary' | 'plain' | 'danger' | 'dark' | 'active' }

export function Button({ look = 'plain', className, ...props }: ButtonProps) {
  const looks = {
    primary: 'bg-amber text-ground hover:bg-[#ffb840] disabled:bg-raised disabled:text-muted',
    plain: 'bg-raised text-ink hover:bg-line disabled:opacity-50',
    active: 'bg-amber-deep text-amber ring-1 ring-amber',
    danger: 'bg-risk-deep text-ink hover:bg-[#54211e]',
    dark: 'bg-ground text-ink hover:bg-panel disabled:opacity-35 disabled:hover:bg-ground',
  }
  return (
    <button
      type="button"
      className={cx('inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold transition-colors', looks[look], className)}
      {...props}
    />
  )
}

export function Panel({ title, aside, children, className }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('min-w-0 rounded-lg bg-panel p-5', className)}>
      {title && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-xl">{title}</h2>
          {aside && <div className="text-xs text-muted">{aside}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="text-4xl">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-muted">{children}</p>}
    </header>
  )
}

export function Meter({ value, tone = 'amber', label, className }: { value: number; tone?: 'amber' | 'good' | 'risk' | 'slate'; label: string; className?: string }) {
  const tones = { amber: 'bg-amber', good: 'bg-good', risk: 'bg-risk', slate: 'bg-slate' }
  const width = Math.max(0, Math.min(100, value))
  return (
    <div role="meter" aria-label={label} aria-valuenow={Math.round(width)} aria-valuemin={0} aria-valuemax={100} className={cx('h-2 overflow-hidden rounded-full bg-raised', className)}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', tones[tone])} style={{ width: `${width}%` }} />
    </div>
  )
}

export function BandTag({ band }: { band: Band }) {
  const tone = {
    advanced: 'bg-good-deep text-good', mixed: 'bg-good-deep text-good', targeted: 'bg-amber-deep text-amber',
    reinforce: 'bg-risk-deep text-risk', none: 'bg-raised text-muted',
  }[band.id]
  return <span className={cx('inline-block rounded px-2 py-0.5 text-xs font-medium', tone)}>{BANDS[band.id].label}</span>
}

export function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg bg-panel p-6 text-ink backdrop:bg-black/70">
      <h2 id={id} className="mb-3 text-2xl">{title}</h2>
      {children}
    </dialog>
  )
}
