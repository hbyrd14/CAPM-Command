import { ResumeBar } from '../components/ResumeBar'
import { Button, PageTitle, Panel } from '../components/ui'
import { getObjective } from '../content/eco'
import { getQuestion } from '../content/questions'
import { XP } from '../engine/progression'
import { usePlayer } from '../state/GameContext'
import { go } from '../state/router'
import { useStart } from '../state/useSessions'

const GROUPS = [
  { key: 'missed', title: 'Missed', text: 'Your last answer was wrong.', empty: 'No open mistakes.' },
  { key: 'weak', title: 'Weak objectives', text: 'Other questions on objectives where you are below 75%.', empty: 'No weak objectives.' },
  { key: 'due', title: 'Due for a refresh', text: 'You knew these. Check that you still do.', empty: 'Nothing is due yet.' },
] as const

export function Review() {
  const { queue, save } = usePlayer()
  const start = useStart()
  const total = queue.missed.length + queue.weak.length + queue.due.length
  const upcoming = Object.values(save.cards).filter((c) => c.lastOk && c.due > Date.now()).sort((a, b) => a.due - b.due)[0]
  return (
    <>
      <PageTitle title="Review">Correct answers come back after 1, 3, 7, 14, 30 and 60 days. A miss starts the cycle again, and fixing it here pays {XP.recovered} extra XP.</PageTitle>
      <ResumeBar />
      {total > 0 ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-amber p-5 text-ground">
          <p className="text-xl font-semibold">{total} {total === 1 ? 'question is' : 'questions are'} ready for review</p>
          <Button look="dark" onClick={() => start.review('all')}>Review {Math.min(15, total)} now</Button>
        </div>
      ) : (
        <Panel className="mb-4">
          <p className="mb-4 text-lg">{save.attempts.length ? `You are up to date.${upcoming ? ` The next question is due on ${new Date(upcoming.due).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}.` : ''}` : 'Questions appear here after you have answered some.'}</p>
          <Button look="primary" onClick={() => go('training')}>Go to Training</Button>
        </Panel>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        {GROUPS.map((g) => {
          const ids = queue[g.key]
          const objectives = [...new Set(ids.map((id) => getQuestion(id).objective))]
          return (
            <Panel key={g.key} title={g.title} aside={<span className="tnum text-lg font-semibold text-ink">{ids.length}</span>}>
              <p className="mb-4 text-sm text-muted">{ids.length ? g.text : g.empty}</p>
              {ids.length > 0 && (
                <>
                  <ul className="mb-4 grid gap-2">
                    {objectives.slice(0, 5).map((o) => <li key={o}>{getObjective(o).name}</li>)}
                    {objectives.length > 5 && <li className="text-muted">and {objectives.length - 5} more</li>}
                  </ul>
                  <Button onClick={() => start.review(g.key)}>Review these</Button>
                </>
              )}
            </Panel>
          )
        })}
      </div>
    </>
  )
}
