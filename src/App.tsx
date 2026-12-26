import { useEffect, useState } from 'react'
import { Call } from './Call'
import { Debrief } from './Debrief'
import { weakSpot, resultOf, type CallState, type Result } from './engine'
import { downloadReminder } from './calendar'
import { Family } from './Family'
import { FridgeCard } from './FridgeCard'
import { Help } from './Help'
import { initialLang, LangContext, saveLang, ui, useText, type Lang } from './i18n'
import { scenarios } from './scenarios'
import { Now } from './Now'
import { swapScreen } from './motion'
import { Handset, Phone } from './Phone'
import { Story } from './Story'
import { Share } from './Share'
import { parseResults } from './storage'
import { TACTICS } from './tactics'

const KEY = 'hang-up.results'

function load(): Record<string, Result> {
  try {
    return parseResults(localStorage.getItem(KEY))
  } catch {
    return {}
  }
}

const fromHash = () => scenarios.find((s) => location.hash === `#/${s.id}`) ?? null

const pages = { '#/now': Now, '#/help': Help, '#/family': Family }
const pageOf = () => pages[location.hash as keyof typeof pages] ?? null
const DAYS = ['Today', 'Yesterday', 'Earlier this week'] as const

/** Enough calls for a pattern to mean something, without making anyone play them all. */
const ENOUGH = 3

export function App() {
  const [lang, setLang] = useState(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = ui[lang].title
  }, [lang])
  const change = (next: Lang) => {
    saveLang(next)
    setLang(next)
  }
  return (
    <LangContext value={lang}>
      <Screens onLang={change} />
    </LangContext>
  )
}

function Screens({ onLang }: { onLang: (l: Lang) => void }) {
  const [scenario, setScenario] = useState(fromHash)
  const [Shown, setShown] = useState(() => pageOf())
  const [attempt, setAttempt] = useState(0)
  const [ended, setEnded] = useState<CallState | null>(null)
  const [results, setResults] = useState(load)

  useEffect(() => {
    const go = () =>
      swapScreen(() => {
        setScenario(fromHash())
        setShown(() => pageOf())
        setEnded(null)
        scrollTo(0, 0)
      })
    addEventListener('hashchange', go)
    return () => removeEventListener('hashchange', go)
  }, [])

  const onEnd = (c: CallState) => {
    const next = { ...results, [scenario!.id]: resultOf(c) }
    setResults(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* Private mode: progress simply lasts for this visit. */
    }
    swapScreen(() => {
      setEnded(c)
      scrollTo(0, 0)
    })
  }

  if (scenario && ended) {
    const next = scenarios.find((s) => s.id !== scenario.id && !results[s.id]) ?? null
    return (
      <Debrief
        scenario={scenario}
        call={ended}
        next={next}
        onRetry={() => {
          setEnded(null)
          setAttempt(attempt + 1)
        }}
      />
    )
  }
  if (scenario) return <Call key={`${scenario.id}-${attempt}`} scenario={scenario} onEnd={onEnd} />
  if (Shown) return <Shown />
  const clear = () => {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* Nothing was stored. */
    }
    setResults({})
    scrollTo(0, 0)
  }
  return <Home results={results} onClear={clear} onLang={onLang} />
}

function Home({ results, onClear, onLang }: { results: Record<string, Result>; onClear: () => void; onLang: (l: Lang) => void }) {
  const { lang, u, t } = useText()
  const status = { safe: u.safe, lost: u.lost, genuine: u.genuine, 'hungup-genuine': u.genuine }
  const done = scenarios.filter((s) => results[s.id]).length
  const next = scenarios.find((s) => !results[s.id])
  const weak = weakSpot(results)
  return (
    <main className="home">
      <header className="hero">
        <div className="intro">
        <button className="text lang" lang={lang === 'en' ? 'hi' : 'en'} onClick={() => onLang(lang === 'en' ? 'hi' : 'en')}>
          {lang === 'en' ? 'हिंदी में देखें' : 'Switch to English'}
        </button>
        <h1>{u.h1}</h1>
        <p>{u.intro}</p>
        {next && <a className="button answer" href={`#/${next.id}`}><Handset />{done ? u.startNext : u.startFirst}</a>}
        </div>
        <Phone mood="idle" screen={next ? u.lcdWaiting.replace('{n}', String(scenarios.length - done)) : u.lcdNone} />
      </header>

      <nav className="urgent" aria-labelledby="urgent">
        <h2 id="urgent">{u.realH}</h2>
        {([['now', u.rightNow], ['help', u.already], ['family', u.loved]] as const).map(([page, label]) => (
          <a key={page} href={`#/${page}`}>
            {label}
            <svg viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8" /></svg>
          </a>
        ))}
      </nav>

      {/* First visit: the idea, then the calls. After that the calls come first. */}
      {!done && <Story />}

      <section className="calls" aria-labelledby="recents">
        <h2 id="recents">{u.recents}</h2>
        <p>{u.recentsP}</p>
        <div className="days">
        {DAYS.map((day) => (
          <div key={day} className="day">
            <h3>{t(day)}</h3>
            <ul className="recents">
              {scenarios.filter((s) => s.day === day).map((s) => (
                <li key={s.id}>
                  <a href={`#/${s.id}`} className={results[s.id] ? 'handled' : undefined}>
                    <span className="who">
                      <strong>{t(s.caller)}</strong>
                      <span>{t(s.detail)}</span>
                    </span>
                    <span className="meta">
                      {results[s.id] ? (
                        <span className={`status ${results[s.id].outcome}`}>{status[results[s.id].outcome]}</span>
                      ) : (
                        <time>{t(s.when)}</time>
                      )}
                      <span className="go">{s.channel === 'chat' ? u.open : u.answer}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        </div>
      </section>

      {done >= ENOUGH && (
        <section className="pattern" aria-labelledby="pattern">
          <h2 id="pattern">{weak ? u.watchOut.replace('{t}', t(TACTICS[weak].name).toLowerCase()) : u.nothingWorked}</h2>
          <p>
            {weak
              ? `${u.movedYou} ${t(TACTICS[weak].how)}`
              : u.neverGave}
          </p>
          <h2>{u.remindH}</h2>
          <p>{u.remindP}</p>
          <button className="button answer" onClick={() => downloadReminder(u.remindTitle, location.origin + location.pathname)}>{u.remindB}</button>
          <button className="text" onClick={onClear}>{u.clear}</button>
        </section>
      )}

      {done > 0 && <Story />}

      <Share />

      <FridgeCard />

      <footer>
        <p>{u.invented}</p>
      </footer>
    </main>
  )
}
