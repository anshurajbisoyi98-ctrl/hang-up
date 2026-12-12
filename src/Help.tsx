import { useState } from 'react'
import { useText } from './i18n'
import { Page } from './Page'

const FIELDS = ['bank', 'amount', 'when', 'ref', 'to', 'how'] as const
type Field = (typeof FIELDS)[number]

/** The first hour after a real scam. What is typed here is held in memory only and is gone when the page closes. */
export function Help() {
  const { u } = useText()
  const [note, setNote] = useState<Partial<Record<Field, string>>>({})
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)

  const filled = FIELDS.filter((f) => note[f]?.trim())
  const text = [u.noteTitle, ...filled.map((f) => `${u[`f_${f}`]}: ${note[f]!.trim()}`)].join('\n')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied('yes')
    } catch {
      setCopied('no')
    }
  }

  return (
    <Page title={u.helpH} lead={u.helpP}>

      <section aria-labelledby="steps">
        <h2 id="steps">{u.stepsH}</h2>
        <ol className="steps">
          <li><strong>{u.s1}</strong><span>{u.s1p}</span></li>
          <li>
            <strong>{u.s3}</strong><span>{u.s3p}</span>
            <a className="button hangup" href="tel:1930">{u.call1930}</a>
          </li>
          <li><strong>{u.s2}</strong><span>{u.s2p}</span></li>
          <li><strong>{u.s4}</strong><span>{u.s4p} <a href="https://cybercrime.gov.in">cybercrime.gov.in</a></span></li>
          <li><strong>{u.s5}</strong><span>{u.s5p}</span></li>
        </ol>
      </section>

      <section className="given">
        <h2>{u.appH}</h2>
        <p>{u.appP}</p>
      </section>

      <section aria-labelledby="note">
        <h2 id="note">{u.noteH}</h2>
        <p className="hint">{u.noteP}</p>
        <form className="noteform" onSubmit={(e) => e.preventDefault()} autoComplete="off">
          {FIELDS.map((f) => (
            <label key={f}>
              {u[`f_${f}`]}
              <input
                value={note[f] ?? ''}
                onChange={(e) => {
                  setNote({ ...note, [f]: e.target.value })
                  setCopied(null)
                }}
              />
            </label>
          ))}
        </form>
        <p className="hint"><strong>{u.never}</strong></p>
        <button className="button answer" disabled={!filled.length} onClick={() => void copy()}>{u.copy}</button>
        <p role="status">{copied === 'yes' ? u.copied : copied === 'no' ? u.notCopied : ''}</p>
        {copied === 'no' && <pre>{text}</pre>}
      </section>

      <section className="tell">
        <h2>{u.blackH}</h2>
        <p>{u.blackP}</p>
        <h2>{u.againH}</h2>
        <p>{u.againP}</p>
        <h2>{u.tryH}</h2>
        <p>{u.tryP} <a href="https://sancharsaathi.gov.in">sancharsaathi.gov.in</a></p>
      </section>

      <section className="verdict calm">
        <h2>{u.heavyH}</h2>
        <p>{u.heavyP}</p>
        <a className="button answer" href="tel:14416">{u.callManas}</a>
        <p>{u.heavyNow}</p>
      </section>
    </Page>
  )
}
