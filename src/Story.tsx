import { scroll } from 'motion'
import { useEffect, useRef, useState } from 'react'
import { useText } from './i18n'
import { calm } from './motion'
import { Phone } from './Phone'

/** Where each beat begins, as a share of the scroll. The handset moves just around the turns. */
const TURNS = [0, 0.24, 0.5, 0.76]
const part = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)))
const ease = (x: number) => x * x * (3 - 2 * x)

/**
 * A scam call in four beats. Scrolling is the hand on the receiver: it lifts, waits and goes back exactly as fast as
 * the page moves, forwards or backwards. With reduced motion, or text too large to pin, it is simply four short lines.
 */
export function Story() {
  const { u } = useText()
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const prop = useRef<HTMLDivElement>(null)
  const lift = useRef<((v: number) => void) | null>(null)
  const [beat, setBeat] = useState(0)
  const [flat, setFlat] = useState(calm)
  const beats = [[u.st1, u.st1p], [u.st2, u.st2p], [u.st3, u.st3p], [u.st4, u.st4p]]
  const screens = [u.stNumber, u.lcdLine, u.lcdStay, u.lcdEnded]

  // Pinning hides whatever does not fit, so it is only used when every beat fits.
  useEffect(() => {
    const measure = () => {
      const words = [...stage.current!.querySelectorAll('li')].map((li) => li.scrollHeight)
      setFlat(calm() || Math.max(...words) > innerHeight * 0.42)
    }
    const watch = new ResizeObserver(measure)
    watch.observe(stage.current!)
    stage.current!.querySelectorAll('li').forEach((li) => watch.observe(li))
    const setting = matchMedia('(prefers-reduced-motion: reduce)')
    setting.addEventListener('change', measure)
    return () => {
      watch.disconnect()
      setting.removeEventListener('change', measure)
    }
  }, [])

  useEffect(() => {
    if (flat) {
      lift.current?.(0)
      prop.current!.style.transform = ''
      return
    }
    return scroll(
      (p: number) => {
        lift.current?.(ease(part(p, 0.2, 0.32)) - ease(part(p, 0.72, 0.8)))
        // The telephone leans in while the caller has hold of you, and lets go when you do.
        const grip = ease(part(p, 0.28, 0.68)) - ease(part(p, 0.72, 0.8))
        prop.current!.style.transform = `scale(${0.9 + 0.16 * grip})`
        setBeat(TURNS.findLastIndex((t) => p >= t))
      },
      { target: track.current!, offset: ['start start', 'end end'] },
    )
  }, [flat])

  return (
    <section ref={track} className={`story ${flat ? 'flat' : `beat-${beat}`}`} aria-labelledby="story">
      <div className="stage" ref={stage}>
        <div className="words-side">
          <h2 id="story" className="sr">{u.storyH}</h2>
          <ol>
            {beats.map(([title, line], i) => (
              <li key={title} className={i === beat ? 'on' : i < beat ? 'past' : undefined}>
                <strong>{title}</strong>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="prop" ref={prop}>
          <Phone mood={!flat && beat === 0 ? 'ringing' : 'story'} screen={screens[beat]} lift={lift} />
        </div>
      </div>
    </section>
  )
}
