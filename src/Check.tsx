import { useState } from 'react'
import { useText } from './i18n'
import type { Scenario } from './types'

/** The one habit that works on every caller, practised after every call: check without using anything the caller gave you. */
export function Check({ scenario: s }: { scenario: Scenario }) {
  const { u, t } = useText()
  const [picked, setPicked] = useState<number | null>(null)
  const options = [
    { say: t(s.check), why: s.genuine ? u.ckYesReal : u.ckYes, ok: true },
    { say: u.ckThem, why: u.ckThemWhy, ok: false },
    { say: u.ckSearch, why: u.ckSearchWhy, ok: false },
  ]
  // Moves the right answer around, the same way each time for a given caller.
  const shift = s.id.length % 3
  const shown = [...options.slice(shift), ...options.slice(0, shift)]
  const choice = picked === null ? null : shown[picked]
  return (
    <section className="check" aria-labelledby="check">
      <h2 id="check">{u.ckH}</h2>
      <p>{u.ckP}</p>
      <div className="asks">
        {shown.map((o, i) => (
          <button key={o.say} className={`reply ${picked === i ? (o.ok ? 'right' : 'wrong') : ''}`} aria-pressed={picked === i} onClick={() => setPicked(i)}>
            {o.say}
          </button>
        ))}
      </div>
      <p role="status" className={choice ? `note ${choice.ok ? 'good' : 'fell'}` : 'note'}>
        {choice && <><strong>{choice.ok ? u.ckRight : u.ckWrong}</strong> {choice.why}</>}
      </p>
    </section>
  )
}
