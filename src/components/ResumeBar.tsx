import { getMission } from '../content/missions'
import { usePlayer } from '../state/GameContext'
import { go, type Route } from '../state/router'
import { Button } from './ui'

/** Offers unfinished sessions, which survive closing the page. */
export function ResumeBar() {
  const { sessions } = usePlayer()
  const items: { route: Route; text: string }[] = []
  if (sessions.exam && !sessions.exam.result) items.push({ route: 'exam', text: 'A practice exam is running, and its clock has not stopped.' })
  if (sessions.mission && sessions.mission.stage !== 'done') items.push({ route: 'mission', text: `Mission in progress: ${getMission(sessions.mission.missionId)!.title}` })
  if (sessions.quiz && !sessions.quiz.finished) items.push({ route: 'quiz', text: `${sessions.quiz.mode === 'review' ? 'Review' : 'Training'} in progress: question ${sessions.quiz.index + 1} of ${sessions.quiz.items.length}` })
  return items.map((i) => (
    <div key={i.route} className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-raised px-5 py-3">
      <p>{i.text}</p>
      <Button look="dark" onClick={() => go(i.route)}>Resume</Button>
    </div>
  ))
}
