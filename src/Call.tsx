import { useEffect, useRef, useState } from 'react'
import { begin, choose, finish, hangUp, hear, nodeOf, type CallState } from './engine'
import { translate, useText } from './i18n'
import { calm } from './motion'
import { Handset, Phone } from './Phone'
import type { Choice, Scenario } from './types'
import { deliver, stopSpeaking, useVoice } from './voice'

const HESITATION_MS = 14000

export function Call({ scenario: s, onEnd }: { scenario: Scenario; onEnd: (c: CallState) => void }) {
  const { lang, u, t } = useText()
  const chat = s.channel === 'chat'
  const voice = useVoice(lang)
  const [answered, setAnswered] = useState(chat)
  const [lifting, setLifting] = useState(false)
  const [down, setDown] = useState(false)
  const [call, setCall] = useState(begin)
  const [talking, setTalking] = useState(true)
  const [aloud, setAloud] = useState(true)
  const [seconds, setSeconds] = useState(0)
  const latest = useRef({ call, voice: aloud ? voice : null, onEnd })
  latest.current = { call, voice: aloud ? voice : null, onEnd }
  const foot = useRef<HTMLDivElement>(null)

  // Play the current node, then nudge once if the person hesitates.
  useEffect(() => {
    if (!answered || down) return
    const stop = new AbortController()
    let idle = 0
    const node = s.nodes[call.nodeId]
    const run = async () => {
      setTalking(true)
      for (const line of node.lines) {
        if (chat) await deliver('', null, stop.signal)
        if (stop.signal.aborted) return
        setCall((c) => hear(c, line))
        await deliver(translate(lang, line.text), chat ? null : latest.current.voice, stop.signal)
        if (stop.signal.aborted) return
      }
      setTalking(false)
      if (node.end) return latest.current.onEnd(finish(s, latest.current.call))
      if (node.nudge)
        idle = window.setTimeout(() => {
          setCall((c) => hear(c, node.nudge!))
          void deliver(translate(lang, node.nudge!.text), chat ? null : latest.current.voice, stop.signal)
        }, HESITATION_MS)
    }
    // Deferred so React's development double-mount does not play the first line twice.
    const start = window.setTimeout(() => void run(), 0)
    return () => {
      clearTimeout(start)
      clearTimeout(idle)
      stop.abort()
    }
  }, [answered, down, call.nodeId, chat, lang, s])

  // The handset takes a moment to leave the hook, and a moment to land on it.
  useEffect(() => {
    if (!lifting) return
    const timer = setTimeout(() => setAnswered(true), calm() ? 0 : 420)
    return () => clearTimeout(timer)
  }, [lifting])
  useEffect(() => {
    if (!down) return
    const timer = setTimeout(() => latest.current.onEnd(hangUp(s, latest.current.call)), calm() ? 0 : 1000)
    return () => clearTimeout(timer)
  }, [down, s])

  useEffect(() => {
    if (!answered || down || chat) return
    const t = setInterval(() => setSeconds((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [answered, down, chat])

  useEffect(() => {
    if (!answered) return
    // The reply bar is sticky, so scroll the page itself or it can cover the caller's last words.
    window.scrollTo(0, document.documentElement.scrollHeight)
  }, [answered, call.log.length, talking])

  if (!answered)
    return (
      <main className="call ringing">
        <div className="caller">
          <p>{u.incoming}</p>
          <h1>{t(s.caller)}</h1>
          <p>{t(s.detail)}</p>
        </div>
        <Phone mood={lifting ? 'lifted' : 'ringing'} screen={t(s.caller)} />
        <div className="ring-actions">
          <a className="button decline" href="#/">{u.notNow}</a>
          <button className="button answer" onClick={() => setLifting(true)} autoFocus><Handset />{u.answer}</button>
        </div>
      </main>
    )

  if (down)
    return (
      <main className="call ringing hung">
        <div className="caller" role="status">
          <h1>{u.youHung}</h1>
        </div>
        <Phone mood="down" screen={u.lcdEnded} />
      </main>
    )

  const node = nodeOf(s, call)
  const pick = (c: Choice) => {
    stopSpeaking()
    setTalking(true)
    // The chosen button is about to disappear; keep keyboard users in place.
    foot.current?.focus({ preventScroll: true })
    setCall((prev) => choose(prev, c))
  }
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <main className={`call ${chat ? 'chat' : 'live'}`}>
      <header className="callbar">
        <div>
          <h1>{t(s.caller)}</h1>
          <p>{chat ? (s.known ? u.inContacts : u.notContact) : clock}</p>
        </div>
        {!chat && !voice && <p>{u.noVoice}</p>}
        {!chat && voice && (
          <button
            className="text"
            onClick={() => {
              if (aloud) stopSpeaking()
              setAloud(!aloud)
            }}
          >
            {aloud ? u.voiceOff : u.voiceOn}
          </button>
        )}
      </header>

      <div className="log" role="log" aria-live="polite">
        {call.log.map((e, i) => (
          <p key={i} className={e.aside ? 'aside' : `${e.who}${e.act ? ' act' : ''}`}>
            {!e.aside && <span className="sr">{`${e.who === 'them' ? u.caller : u.you}: `}</span>}
            {t(e.text)}
          </p>
        ))}
        {talking && <p className="pending" aria-hidden="true">{chat ? u.typing : u.speaking}</p>}
      </div>

      <div className="replies" ref={foot} tabIndex={-1}>
        {!talking &&
          node.choices?.map((c) => (
            <button key={c.say} className={`reply${c.act ? ' act' : ''}`} onClick={() => pick(c)}>
              {t(c.say)}
            </button>
          ))}
        <button
          className="button hangup"
          onClick={() => {
            stopSpeaking()
            if (chat) onEnd(hangUp(s, call))
            else setDown(true)
          }}
        >
          {!chat && <Handset down />}{chat ? u.leave : u.hangUp}
        </button>
      </div>
    </main>
  )
}
