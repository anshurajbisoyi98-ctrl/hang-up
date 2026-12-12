import { useText } from './i18n'
import { Page } from './Page'
import { SendButton } from './Share'

/** For the relative who can see it happening. Arguing about who is right rarely works, so this never asks for that. */
export function Family() {
  const { u } = useText()
  const steps = [[u.fm1, u.fm1p], [u.fm2, u.fm2p], [u.fm3, u.fm3p], [u.fm4, u.fm4p]]
  const words = [[u.no1, u.yes1], [u.no2, u.yes2], [u.no3, u.yes3], [u.no4, u.yes4]]
  const promise = [u.pr1, u.pr2, u.pr3]
  return (
    <Page title={u.famH} lead={u.famP}>
      <section aria-labelledby="during">
        <h2 id="during">{u.duringH}</h2>
        <ol className="steps">
          {steps.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}
        </ol>
      </section>
      <section aria-labelledby="words">
        <h2 id="words">{u.wordsH}</h2>
        <dl className="words">
          {words.map(([no, yes]) => (
            <div key={no}>
              <dt><span className="sr">{u.insteadOf}: </span><s>{no}</s></dt>
              <dd><span className="sr">{u.trySaying}: </span>{yes}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="pattern" aria-labelledby="promise">
        <h2 id="promise">{u.prH}</h2>
        <ul>{promise.map((p) => <li key={p}>{p}</li>)}</ul>
        <p>{u.prP}</p>
        <SendButton text={[u.prH, ...promise.map((p) => `• ${p}`)].join('\n')} label={u.prB} />
      </section>
    </Page>
  )
}
