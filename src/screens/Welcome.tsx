import { useState } from 'react'
import { Logo } from '../App'
import { Button } from '../components/ui'
import { DOMAINS } from '../content/eco'
import { useGame } from '../state/GameContext'
import { go } from '../state/router'

export function Welcome() {
  const { begin } = useGame()
  const [name, setName] = useState('')
  return (
    <main className="mx-auto grid min-h-screen max-w-6xl content-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
      <div>
        <Logo />
        <h1 className="mt-10 text-5xl sm:text-6xl">Run the project. Pass the exam.</h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          Take charge of live events, make the calls a project manager has to make, and build the knowledge that the CAPM exam tests.
        </p>
        <form
          className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            begin(name.trim() || 'Player')
            go('dashboard')
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="mb-1.5 block text-sm font-medium">Your name</span>
            <input id="player-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="off" className="min-h-11 w-full rounded-md bg-raised px-3 text-base" />
          </label>
          <Button type="submit" look="primary">Take command</Button>
        </form>
        <p className="mt-4 max-w-md text-sm text-muted">Your progress is stored in this browser only.</p>
      </div>
      <div>
        <h2 className="mb-4 text-xl">What the exam covers</h2>
        <ul className="grid gap-2">
          {DOMAINS.map((d) => (
            <li key={d.id} className="relative overflow-hidden rounded-md bg-panel">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-amber-deep" style={{ width: `${d.weight * 2.4}%` }} />
              <span className="relative flex min-h-16 items-center justify-between gap-4 px-4 py-3">
                <span>{d.name}</span>
                <span className="tnum font-display text-3xl font-semibold text-amber">{d.weight}%</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          The exam has 150 questions and takes 180 minutes. This is an independent study tool, not a PMI product or a guarantee of certification.
        </p>
      </div>
    </main>
  )
}
