import { useEffect, useState } from 'react'
import { CampaignBoard } from '../components/CampaignBoard'
import { ResumeBar } from '../components/ResumeBar'
import { Button, Dialog, PageTitle, Panel, money, plural } from '../components/ui'
import { MISSIONS, getMission } from '../content/missions'
import { isUnlocked } from '../engine/progress'
import type { Mission } from '../types'
import { usePlayer } from '../state/GameContext'
import { go } from '../state/router'
import { useStart } from '../state/useSessions'

const LEVEL = { 1: 'Introductory', 2: 'Intermediate', 3: 'Advanced' }

let selected: string | null = null

/** Opens Career with one mission selected. */
export function openMission(id: string) {
  selected = id
  go('career')
}

export function Career() {
  const { save, sessions } = usePlayer()
  const start = useStart()
  const [picked, setPicked] = useState(
    () => getMission(selected ?? '') ?? MISSIONS.find((m) => isUnlocked(save, m) && !save.missions[m.id]?.passed) ?? MISSIONS[0],
  )
  const [confirming, setConfirming] = useState(false)
  useEffect(() => {
    selected = null
  }, [])

  const unlocked = isUnlocked(save, picked)
  const record = save.missions[picked.id]
  const running = sessions.mission && sessions.mission.stage !== 'done' ? sessions.mission : null
  const launch = () => (running ? setConfirming(true) : start.mission(picked.id))

  return (
    <>
      <PageTitle title="Career">Each mission is one project. Your decisions move the budget, schedule, quality and trust, and early choices come back later.</PageTitle>
      <ResumeBar />
      <Panel title="Campaign schedule" className="mb-4">
        <CampaignBoard onOpen={(m) => {
          setPicked(m)
          document.getElementById('mission-file')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }} />
      </Panel>
      <section id="mission-file" className="scroll-mb-24 rounded-lg bg-panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1 basis-80">
            <h2 className="text-3xl">{picked.title}</h2>
            <p className="mt-1 text-lg text-muted">{picked.tagline}</p>
          </div>
          <Button look="primary" disabled={!unlocked} onClick={launch}>{record ? 'Play again' : 'Start mission'}</Button>
        </div>
        {!unlocked && <p className="mt-4 rounded-md bg-raised px-4 py-3">Pass {getMission(picked.requires!)!.title} to unlock this.</p>}
        <MissionFacts mission={picked} best={record?.best} plays={record?.plays} />
      </section>
      {confirming && (
        <Dialog title="Leave the current mission?" onClose={() => setConfirming(false)}>
          <p className="text-muted">{getMission(running!.missionId)!.title} is still in progress. Starting a mission now discards it.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button onClick={() => setConfirming(false)}>Keep it</Button>
            <Button look="danger" onClick={() => start.mission(picked.id)}>Discard and start</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}

function MissionFacts({ mission, best, plays }: { mission: Mission; best?: number; plays?: number }) {
  const facts = [
    ['Level', LEVEL[mission.difficulty]],
    ['Project budget', money(mission.budget)],
    ['Timeline', plural(mission.timelineWeeks, 'week')],
    ['Score to pass', String(mission.passScore)],
    ['Decisions', String(mission.steps.filter((s) => s.kind !== 'event').length)],
    ['Your best', best === undefined ? 'Not played' : `${best} in ${plural(plays ?? 1, 'attempt')}`],
  ]
  return (
    <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
      {facts.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs text-muted">{k}</dt>
          <dd className="tnum font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
