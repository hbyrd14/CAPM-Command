import { Check, X } from 'lucide-react'
import { useEffect } from 'react'
import { getDomain, getObjective } from '../content/eco'
import { getQuestion } from '../content/questions'
import type { Served } from '../engine/questions'
import { cx } from './ui'

const DIFFICULTY = { 1: 'Foundation', 2: 'Standard', 3: 'Hard' }
const TYPE = { concept: 'Concept', scenario: 'Scenario', calculation: 'Calculation' }

interface Props {
  served: Served
  picked: string | null
  onPick: (choiceId: string) => void
  /** Shows the right answer and why each option is right or wrong. */
  revealed?: boolean
  /** Exam questions hide the objective, since it can give the answer away. */
  hideObjective?: boolean
}

/** Shows one question. It knows nothing about scoring, so every mode reuses it. */
export function QuestionCard({ served, picked, onPick, revealed = false, hideObjective = false }: Props) {
  const question = getQuestion(served.id)
  const choices = served.order.map((id) => question.choices.find((c) => c.id === id)!)

  useEffect(() => {
    if (revealed) return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const id = served.order[Number(e.key) - 1]
      if (id) onPick(id)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [served, revealed, onPick])

  return (
    <div>
      <p className="mb-3 text-xs text-muted">
        {hideObjective
          ? `${TYPE[question.type]} question`
          : `${getDomain(question.domain).short} · ${getObjective(question.objective).name} · ${DIFFICULTY[question.difficulty]}`}
      </p>
      <p id={`text-${question.id}`} className="mb-5 max-w-[68ch] text-lg leading-relaxed font-medium">{question.text}</p>
      <div role="radiogroup" aria-labelledby={`text-${question.id}`} className="grid gap-2">
        {choices.map((choice, i) => {
          const isPicked = picked === choice.id
          const isRight = choice.id === question.correctId
          const state = !revealed ? (isPicked ? 'picked' : 'idle') : isRight ? 'right' : isPicked ? 'wrong' : 'rest'
          return (
            <button
              key={choice.id}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={revealed}
              onClick={() => onPick(choice.id)}
              className={cx(
                'flex min-h-12 items-start gap-3 rounded-md px-3 py-3 text-left transition-colors',
                state === 'idle' && 'bg-raised hover:bg-line',
                state === 'picked' && 'bg-amber-deep ring-2 ring-amber',
                state === 'right' && 'bg-good-deep ring-1 ring-good',
                state === 'wrong' && 'bg-risk-deep ring-1 ring-risk',
                state === 'rest' && 'bg-raised/60',
              )}
            >
              <span className={cx('tnum mt-px grid size-6 shrink-0 place-items-center rounded text-sm font-semibold', state === 'picked' ? 'bg-amber text-ground' : 'bg-ground text-muted')}>
                {state === 'right' ? <Check size={16} className="text-good" aria-label="Correct answer" /> : state === 'wrong' ? <X size={16} className="text-risk" aria-label="Your answer, incorrect" /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className="block">{choice.text}</span>
                {revealed && <span className="mt-1 block text-sm text-muted">{choice.why}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** The lesson after an answer. */
export function Explanation({ questionId, ok }: { questionId: string; ok: boolean }) {
  const question = getQuestion(questionId)
  const objective = getObjective(question.objective)
  return (
    <div className="mt-5 animate-rise rounded-md bg-ground p-4" role="status">
      <p className={cx('mb-1 font-semibold', ok ? 'text-good' : 'text-risk')}>{ok ? 'Correct' : 'Not this time'}</p>
      <p className="max-w-[70ch]">{question.explanation}</p>
      {!ok && (
        <p className="mt-3 max-w-[70ch] text-sm text-muted">
          <span className="font-semibold text-ink">Key idea. </span>
          {objective.teach}
        </p>
      )}
    </div>
  )
}
