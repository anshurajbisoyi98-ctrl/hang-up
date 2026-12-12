import { useEffect, useRef, useState } from 'react'
import { useText } from './i18n'
import { Page } from './Page'

const ASKS = ['money', 'code', 'scan', 'app', 'arrest', 'secret', 'none'] as const
type Ask = (typeof ASKS)[number]

/** For someone holding a worrying call. One tap, one answer, one sentence to say. */
export function Now() {
  const { u } = useText()
  const [ask, setAsk] = useState<Ask | null>(null)
  const answer = useRef<HTMLDivElement>(null)
  // The answer must be impossible to miss: on a phone it would otherwise open below the screen.
  useEffect(() => {
    if (ask) answer.current?.scrollIntoView({ block: 'start' })
  }, [ask])
  return (
    <Page title={u.nowH} lead={u.nowP}>
      <section aria-labelledby="asks">
        <h2 id="asks">{u.askH}</h2>
        <div className="asks">
          {ASKS.map((a) => (
            <button key={a} className="reply" aria-pressed={ask === a} onClick={() => setAsk(a)}>{u[`a_${a}`]}</button>
          ))}
        </div>
      </section>
      <div role="status" ref={answer} className="answered">
        {ask && (
          <section className={ask === 'none' ? 'verdict calm' : 'verdict'}>
            <h2>{ask === 'none' ? u.checkFirst : u.hangNow}</h2>
            <p>{u[`w_${ask}`]}</p>
            <p>{u.sayThis}</p>
            <blockquote>{u.nowSay}</blockquote>
          </section>
        )}
      </div>
      <section className="tell">
        <h2>{u.thenH}</h2>
        <p>{u.thenP}</p>
        <p><a href="#/help">{u.already}</a></p>
      </section>
    </Page>
  )
}
