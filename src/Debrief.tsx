import { useEffect, useRef } from 'react'
import { Check } from './Check'
import type { CallState, Outcome } from './engine'
import { ui, useText } from './i18n'
import { Share } from './Share'
import { TACTICS } from './tactics'
import type { Scenario } from './types'

function headline(u: (typeof ui)['en'], outcome: Outcome, given: number): [string, string] {
  if (outcome === 'lost') return [u.lostH, u.lostP]
  if (outcome === 'safe') return given ? [u.scratchH, u.scratchP] : [u.safeH, u.safeP]
  if (outcome === 'hungup-genuine') return [u.hungH, u.hungP]
  return [u.genH, u.genP]
}

export function Debrief({ scenario: s, call, next, onRetry }: {
  scenario: Scenario
  call: CallState
  next: Scenario | null
  onRetry: () => void
}) {
  const { u, t } = useText()
  const [title, sub] = headline(u, call.outcome!, call.given.length)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const explained = new Set<string>()

  return (
    <main className="debrief">
      <header className={`band ${call.outcome === 'lost' ? 'lost' : call.outcome === 'safe' ? 'safe' : 'real'}`}>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <p>{sub}</p>
      </header>

      {call.given.length > 0 && (
        <section className="given">
          <h2>{u.leftWith}</h2>
          <ul>{call.given.map((g) => <li key={g}>{t(g)}</li>)}</ul>
        </section>
      )}

      <section>
        <h2>{u.marked}</h2>
        <ol className="transcript">
          {call.log.map((e, i) => {
            const tactic = e.tactic && TACTICS[e.tactic]
            const first = e.tactic && !explained.has(e.tactic)
            if (e.tactic) explained.add(e.tactic)
            if (e.aside) return <li key={i} className="aside">{t(e.text)}</li>
            return (
              <li key={i} className={e.who}>
                <p className="said">
                  <span className="speaker">{e.who === 'them' ? u.caller : u.you}</span>
                  {tactic ? <mark>{t(e.text)}</mark> : e.act ? <em>{t(e.text)}</em> : t(e.text)}
                </p>
                {tactic && <p className="note"><strong>{t(tactic.name)}</strong>{first && <><br />{t(tactic.how)}</>}</p>}
                {e.fell && <p className="note fell"><strong>{u.worked}</strong> {u.answering.replace('{t}', t(TACTICS[e.fell].name).toLowerCase())}</p>}
                {e.good && <p className="note good"><strong>{u.goodMove}</strong> {t(e.good)}</p>}
              </li>
            )
          })}
        </ol>
      </section>

      <section className="tell">
        <h2>{s.genuine ? u.howTell : u.gaveAway}</h2>
        <p>{t(s.tell)}</p>
      </section>

      <Check scenario={s} />

      <section className="tell">
        <h2>{u.sayNext}</h2>
        <blockquote>{t(s.script)}</blockquote>
      </section>

      {!next && <Share />}

      <nav className="after">
        {next ? <a className="button answer" href={`#/${next.id}`}>{u.next.replace('{t}', t(next.caller))}</a> : <a className="button answer" href="#/">{u.seeMoved}</a>}
        <button className="text" onClick={onRetry}>{u.again}</button>
        {next && <a className="text" href="#/">{u.back}</a>}
      </nav>
    </main>
  )
}
