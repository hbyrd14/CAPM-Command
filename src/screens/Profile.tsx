import { useState } from 'react'
import { DomainBars } from '../components/DomainBars'
import { Button, Dialog, PageTitle, Panel, pct } from '../components/ui'
import { MISSIONS } from '../content/missions'
import { levelInfo, liveStreak } from '../engine/progression'
import { usePlayer } from '../state/GameContext'
import { go } from '../state/router'

export function Profile() {
  const { save, mastery, rename, importSave, reset } = usePlayer()
  const [name, setName] = useState(save.profile.name)
  const [backup, setBackup] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [dialog, setDialog] = useState<'reset' | 'restore' | null>(null)
  const level = levelInfo(save.xp)
  const answers = save.attempts
  const seconds = answers.length ? Math.round(answers.reduce((n, a) => n + a.ms, 0) / answers.length / 1000) : null

  const copy = async () => {
    const text = JSON.stringify(save)
    try {
      await navigator.clipboard.writeText(text)
      setMessage({ ok: true, text: 'Backup copied. Paste it somewhere safe.' })
    } catch {
      setBackup(text)
      setMessage({ ok: false, text: 'The browser blocked copying. Select the text below and copy it yourself.' })
    }
  }
  const restore = () => {
    try {
      importSave(backup.trim())
      setBackup('')
      setMessage(null)
      go('dashboard')
    } catch (e) {
      setMessage({ ok: false, text: e instanceof SyntaxError ? 'That text is not a complete backup.' : (e as Error).message })
    }
    setDialog(null)
  }

  return (
    <>
      <PageTitle title="Profile" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Record">
          <form className="mb-6 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) rename(name.trim()) }}>
            <label className="min-w-0 flex-1"><span className="mb-1.5 block text-sm text-muted">Player name</span>
              <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className="min-h-11 w-full rounded-md bg-raised px-3 text-base" />
            </label>
            <Button type="submit" disabled={!name.trim() || name.trim() === save.profile.name}>Save</Button>
          </form>
          <dl className="grid gap-3">
            {[
              ['Level', `${level.level}, ${level.title}`],
              ['Total XP', save.xp.toLocaleString('en-US')],
              ['Missions passed', `${MISSIONS.filter((m) => save.missions[m.id]?.passed).length} of ${MISSIONS.length}`],
              ['Study streak', `${liveStreak(save.streak, Date.now())} (best ${save.streak.best})`],
              ['Questions answered', answers.length.toLocaleString('en-US')],
              ['Overall accuracy', pct(mastery.overall)],
              ['Average time per question', seconds === null ? 'No data' : `${seconds} seconds`],
              ['Exam readiness', `${mastery.readiness} of 100`],
            ].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="tnum text-right font-semibold">{v}</dd></div>)}
          </dl>
        </Panel>
        <Panel title="Domain mastery"><DomainBars mastery={mastery} /></Panel>
        <Panel title="Back up and restore" className="lg:col-span-2">
          <p className="mb-4 max-w-[70ch] text-muted">Progress is kept in this browser only. Clearing site data removes it, and other devices do not see it. Copy a backup to move it or keep it safe.</p>
          <Button look="primary" onClick={copy}>Copy backup</Button>
          <label className="mt-5 block"><span className="mb-1.5 block text-sm text-muted">Paste a backup to restore it</span>
            <textarea id="backup" value={backup} onChange={(e) => setBackup(e.target.value)} rows={3} spellCheck={false} className="w-full rounded-md bg-raised p-3 text-base" />
          </label>
          {message && <p role="status" className={message.ok ? 'mt-2 text-good' : 'mt-2 text-risk'}>{message.text}</p>}
          <div className="mt-3 flex flex-wrap justify-between gap-2">
            <Button disabled={!backup.trim()} onClick={() => setDialog('restore')}>Restore</Button>
            <Button look="danger" onClick={() => setDialog('reset')}>Erase all progress</Button>
          </div>
        </Panel>
      </div>
      {dialog && (
        <Dialog title={dialog === 'reset' ? 'Erase all progress?' : 'Replace your progress?'} onClose={() => setDialog(null)}>
          <p className="text-muted">{dialog === 'reset' ? 'Your level, answers and missions will be deleted from this browser. Only a backup can bring them back.' : 'The backup replaces everything that is stored in this browser now.'}</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button onClick={() => setDialog(null)}>Cancel</Button>
            <Button look="danger" onClick={dialog === 'reset' ? reset : restore}>{dialog === 'reset' ? 'Erase' : 'Replace'}</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
