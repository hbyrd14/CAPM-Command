import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Explanation, QuestionCard } from '../components/QuestionCard'
import { Button, Meter, Panel, plural } from '../components/ui'
import { getObjective } from '../content/eco'
import { getQuestion } from '../content/questions'
import { bandFor } from '../engine/mastery'
import { usePlayer } from '../state/GameContext'
import { go } from '../state/router'
import type { QuizSession } from '../state/sessions'
import { useStart } from '../state/useSessions'

const isRight = (session: QuizSession, i: number) => session.picked[i] === getQuestion(session.items[i].id).correctId

/** Runs Training and Review. Each answer is explained before the next question. */
export function Quiz() {
  const { sessions } = usePlayer()
  const session = sessions.quiz
  if (!session) {
    return <Panel title="No session is running"><Button look="primary" onClick={() => go('training')}>Go to Training</Button></Panel>
  }
  if (session.finished) return <Summary session={session} />
  return <Ask key={session.index} session={session} />
}

function Ask({ session }: { session: QuizSession }) {
  const { answer, finishQuiz, setSession, mastery } = usePlayer()
  const served = session.items[session.index]
  const question = getQuestion(served.id)
  const submitted = session.picked[session.index] ?? null
  const [choice, setChoice] = useState<string | null>(submitted)
  const [servedAt] = useState(() => Date.now())
  // Fixed when the question opens, so that the answer itself does not change it.
  const [reteach] = useState(() => bandFor(mastery.objectives[question.objective].accuracy).id === 'reinforce')
  const last = session.index + 1 === session.items.length

  const submit = () => {
    if (!choice || submitted) return
    const ok = choice === question.correctId
    const xp = answer({ q: question.id, ok, ms: Date.now() - servedAt, mode: session.mode })
    setSession('quiz', { ...session, picked: [...session.picked, choice], xp: session.xp + xp })
  }
  const next = () => {
    if (!last) {
      setSession('quiz', { ...session, index: session.index + 1 })
      scrollTo(0, 0)
      return
    }
    const right = session.items.filter((_, i) => isRight(session, i)).length
    finishQuiz(session.mode, session.mode === 'review' ? session.label : `Training: ${session.label}`, Math.round((right / session.items.length) * 100), session.xp)
    setSession('quiz', { ...session, finished: true })
    scrollTo(0, 0)
  }

  return (
    <>
      <header className="mb-4">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl">{session.label}</h1>
          <p className="tnum text-sm text-muted">Question {session.index + 1} of {session.items.length} · +{session.xp} XP</p>
        </div>
        <Meter value={(session.picked.length / session.items.length) * 100} label="Session progress" />
      </header>
      <section className="rounded-lg bg-panel p-5 sm:p-7">
        {reteach && !submitted && (
          <p className="mb-5 max-w-[70ch] rounded-md bg-ground p-4 text-sm"><span className="font-semibold text-amber">Before you answer. </span>{getObjective(question.objective).teach}</p>
        )}
        <QuestionCard served={served} picked={submitted ?? choice} onPick={setChoice} revealed={Boolean(submitted)} />
        {submitted && <Explanation questionId={question.id} ok={submitted === question.correctId} />}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {submitted ? (
            <Button key="next" look="primary" autoFocus onClick={next}>{last ? 'Finish' : 'Next question'} <ArrowRight size={18} aria-hidden="true" /></Button>
          ) : (
            <Button key="check" look="primary" disabled={!choice} onClick={submit}>Check answer</Button>
          )}
          {!submitted && <span className="hidden text-sm text-muted lg:inline">Keys 1 to 4 select an option</span>}
        </div>
      </section>
    </>
  )
}

function Summary({ session }: { session: QuizSession }) {
  const start = useStart()
  const missed = session.items.filter((_, i) => !isRight(session, i))
  const right = session.items.length - missed.length
  return (
    <>
      <section className="rounded-lg bg-panel p-6 sm:p-8">
        <h1 className="text-4xl">{right} of {session.items.length} correct</h1>
        <p className="tnum mt-2 text-lg text-muted">{session.label} · +{session.xp} XP</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {missed.length > 0 && <Button look="primary" onClick={() => start.quiz('review', 'Missed questions', missed.map((m) => m.id))}>Repeat {plural(missed.length, 'missed question')}</Button>}
          <Button look={missed.length ? 'plain' : 'primary'} onClick={() => go('dashboard')}>Back to dashboard</Button>
          <Button onClick={() => go(session.mode === 'review' ? 'review' : 'training')}>New session</Button>
        </div>
      </section>
      {missed.length > 0 && (
        <Panel title="What to take away" className="mt-4">
          <ul className="grid gap-5">
            {missed.map((m) => {
              const q = getQuestion(m.id)
              const o = getObjective(q.objective)
              return (
                <li key={m.id}>
                  <p className="font-semibold">{o.name}</p>
                  <p className="mt-1 max-w-[70ch] text-muted">{o.teach}</p>
                </li>
              )
            })}
          </ul>
        </Panel>
      )}
    </>
  )
}
