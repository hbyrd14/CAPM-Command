import { getObjective } from '../eco'
import type { Difficulty, Question, QuestionType } from '../../types'

type Option = [text: string, why: string]

/**
 * Builds a question. The correct option is written first here for easy
 * authoring. The question engine shuffles options before showing them, so
 * explanations must never refer to an option by letter or position.
 */
export function q(
  id: string,
  objective: string,
  difficulty: Difficulty,
  type: QuestionType,
  text: string,
  correct: Option,
  wrong: [Option, Option, Option],
  explanation: string,
): Question {
  const choices = [correct, ...wrong].map(([t, why], i) => ({ id: `${id}-${i}`, text: t, why }))
  return {
    id,
    domain: getObjective(objective).domain,
    objective,
    difficulty,
    type,
    text,
    choices,
    correctId: choices[0].id,
    explanation,
  }
}
