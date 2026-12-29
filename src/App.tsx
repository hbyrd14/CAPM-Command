import { BookOpenCheck, ClipboardList, LayoutDashboard, RotateCcw, Route as RouteIcon, UserRound, type LucideIcon } from 'lucide-react'
import { cx } from './components/ui'
import { Career } from './screens/Career'
import { Dashboard } from './screens/Dashboard'
import { ExamScreen } from './screens/Exam'
import { MissionScreen } from './screens/Mission'
import { Profile } from './screens/Profile'
import { Quiz } from './screens/Quiz'
import { Review } from './screens/Review'
import { Training } from './screens/Training'
import { Welcome } from './screens/Welcome'
import { useGame } from './state/GameContext'
import { go, useRoute, type Route } from './state/router'

const NAV: { route: Route; label: string; icon: LucideIcon; also?: Route[] }[] = [
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'career', label: 'Career', icon: RouteIcon, also: ['mission'] },
  { route: 'training', label: 'Training', icon: BookOpenCheck },
  { route: 'review', label: 'Review', icon: RotateCcw },
  { route: 'exam', label: 'Exam', icon: ClipboardList },
  { route: 'profile', label: 'Profile', icon: UserRound },
]

const SCREENS: Record<Route, () => React.JSX.Element | null> = {
  dashboard: Dashboard, career: Career, mission: MissionScreen, training: Training,
  quiz: Quiz, exam: ExamScreen, review: Review, profile: Profile,
}

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        <path d="M3 8h13M10 16h17M16 24h10" stroke="var(--color-amber)" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <span className="font-display text-xl leading-none font-semibold">CAPM COMMAND</span>
    </div>
  )
}

export function App() {
  const { save, notices, canStore, queue, sessions } = useGame()
  const route = useRoute()
  if (!save) return <Welcome />
  const Screen = SCREENS[route]
  const quizHome: Route = sessions.quiz?.mode === 'review' ? 'review' : 'training'

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[13.5rem_minmax(0,1fr)]">
      <aside className="px-4 pt-4 lg:sticky lg:top-0 lg:h-screen lg:bg-panel lg:py-6">
        <button type="button" onClick={() => go('dashboard')} aria-label="CAPM COMMAND, go to dashboard" className="lg:mb-8"><Logo /></button>
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:flex-col lg:gap-1 lg:border-0">
          {NAV.map(({ route: to, label, icon: Icon, also }) => {
            const active = route === to || also?.includes(route) || (route === 'quiz' && to === quizHome)
            return (
              <button
                key={to}
                type="button"
                onClick={() => go(to)}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 text-xs font-medium lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-md lg:px-3 lg:text-base',
                  active ? 'text-amber lg:bg-amber-deep' : 'text-muted hover:text-ink lg:hover:bg-raised',
                )}
              >
                <Icon size={20} aria-hidden="true" />
                <span className="max-w-full truncate max-[420px]:text-[0.6875rem]">{label}</span>
                {to === 'review' && queue.missed.length > 0 && (
                  <span className="tnum absolute top-1.5 left-[calc(50%+0.5rem)] grid h-5 min-w-5 place-items-center rounded-full bg-risk px-1 text-xs font-semibold text-ground lg:static lg:ml-auto" aria-label={`${queue.missed.length} missed questions`}>
                    {queue.missed.length}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </aside>

      <main className="mx-auto w-full max-w-[78rem] min-w-0 px-4 pt-6 pb-28 lg:px-8 lg:py-8">
        {!canStore && (
          <p role="alert" className="mb-5 rounded-md bg-risk-deep p-4">
            This browser is not storing your progress, so it will be lost when you close the page. Copy a backup from Profile before you leave.
          </p>
        )}
        <div key={route} className="animate-rise"><Screen /></div>
        <footer className="mt-12 text-xs text-muted">
          An independent study tool. It is not made or endorsed by PMI, and it does not guarantee a pass. All questions are original. CAPM and PMI are marks of the Project Management Institute, Inc.
        </footer>
      </main>

      <div aria-live="polite" className="fixed right-4 bottom-20 z-30 grid gap-2 lg:bottom-6">
        {notices.map((n) => (
          <p key={n.id} className="animate-rise rounded-md bg-amber px-4 py-3 font-semibold text-ground shadow-lg">{n.text}</p>
        ))}
      </div>
    </div>
  )
}
