import { animate } from 'motion'
import { useEffect, useRef, type RefObject } from 'react'
import { useText } from './i18n'
import { buzz, calm } from './motion'

type Mood = 'idle' | 'ringing' | 'lifted' | 'down' | 'story'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
/** Pivot of the handset, and the point on it where the cord is fixed. */
const PIVOT = [64, 165]
const CORD = [68, 286]

/** Where everything sits when the handset is `up` of the way off its hook: 0 is hung up, 1 is in your hand. */
function pose(up: number) {
  const [dx, dy, turn] = [-20 * up, -34 * up, -17 * up]
  const r = (turn * Math.PI) / 180
  const [cx, cy] = [CORD[0] - PIVOT[0], CORD[1] - PIVOT[1]]
  const x = PIVOT[0] + dx + cx * Math.cos(r) - cy * Math.sin(r)
  const y = PIVOT[1] + dy + cx * Math.sin(r) + cy * Math.cos(r)
  return {
    handset: `translate(${dx} ${dy}) rotate(${turn} ${PIVOT[0]} ${PIVOT[1]})`,
    cord: `M${x} ${y}C${x + 4} ${y + 118} 136 ${446 - 20 * up} 136 326`,
  }
}

/**
 * The yellow coin telephone that stood outside shops all over India.
 * It is a picture, so it is hidden from screen readers: the words around it say what is happening.
 */
export function Phone({ mood, screen, lift }: {
  mood: Mood
  screen: string
  /** Hands control of the handset to the caller, so that scrolling can move it. */
  lift?: RefObject<((v: number) => void) | null>
}) {
  const { u } = useText()
  const target = mood === 'lifted' ? 1 : 0
  const up = useRef(mood === 'down' ? 1 : target)
  const handset = useRef<SVGGElement>(null)
  const cord = useRef<SVGGElement>(null)

  useEffect(() => {
    const draw = (v: number) => {
      up.current = v
      const p = pose(v)
      handset.current?.setAttribute('transform', p.handset)
      cord.current?.querySelectorAll('path').forEach((e) => e.setAttribute('d', p.cord))
    }
    if (lift) {
      lift.current = draw
      return
    }
    if (calm()) return draw(target)
    const move = animate(up.current, target, { type: 'spring', visualDuration: mood === 'down' ? 0.24 : 0.34, bounce: mood === 'down' ? 0.42 : 0.2, onUpdate: draw })
    const thud = mood === 'down' ? window.setTimeout(() => buzz(45), 200) : 0
    return () => {
      move.stop()
      clearTimeout(thud)
    }
  }, [mood, target, lift])

  useEffect(() => {
    if (mood !== 'ringing' || lift) return
    buzz([350, 180, 350])
    return () => {
      buzz(0)
    }
  }, [mood, lift])

  const start = pose(up.current)
  return (
    <svg className={`phone ${mood}`} viewBox="0 0 320 432" aria-hidden="true">
      <g className="waves" fill="none" strokeWidth="7" strokeLinecap="round">
        <path d="M22 30 6 14" /><path d="M46 18 40-4" /><path d="M8 58-14 52" />
      </g>
      <g className="box">
        {/* A plain shape, not a blur filter: this is redrawn on every frame of the scroll. */}
        <rect x="116" y="44" width="202" height="306" rx="24" fill="#000" opacity="0.18" />
        <rect x="110" y="34" width="200" height="306" rx="20" fill="#8a5a00" />
        <rect x="104" y="28" width="196" height="304" rx="18" fill="#ffc20e" />
        <path d="M122 28h160a18 18 0 0 1 18 18v4a18 18 0 0 0-18-18H122a18 18 0 0 0-18 18v-4a18 18 0 0 1 18-18Z" fill="#ffe27a" />
        <path d="M84 66h24v40H84a6 6 0 0 1-6-6V72a6 6 0 0 1 6-6ZM84 232h24v40H84a6 6 0 0 1-6-6v-28a6 6 0 0 1 6-6Z" fill="#33302c" />

        <rect x="122" y="48" width="160" height="70" rx="8" fill="#14110d" />
        <rect x="132" y="58" width="140" height="34" rx="4" fill="#b9cf9b" />
        <text x="202" y="81" textAnchor="middle" fontSize="17" fontWeight="700" fill="#14210f" textLength={screen.length > 15 ? 130 : undefined} lengthAdjust="spacingAndGlyphs">{screen}</text>
        <text x="202" y="109" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffc20e">HANG UP</text>

        {[u.lift, u.listen, u.putDown].map((word, i) => (
          <g key={word} transform={`translate(122 ${149 + i * 29})`}>
            <circle cx="9" cy="-5" r="10" fill="#b5211a" />
            <text x="9" y="0" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{i + 1}</text>
            <text x="24" y="0" fontSize="13.500" fontWeight="700" fill="#14110d">{word}</text>
          </g>
        ))}
        {KEYS.map((k, i) => (
          <g key={k} transform={`translate(${206 + (i % 3) * 27} ${132 + Math.floor(i / 3) * 24})`}>
            <rect width="23" height="20" rx="4" fill="#14110d" />
            <rect x="1.500" y="1" width="20" height="15.500" rx="3" fill="#37322c" />
            <text x="11.500" y="13.500" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{k}</text>
          </g>
        ))}

        <rect x="122" y="246" width="66" height="66" rx="8" fill="#14110d" />
        <rect x="130" y="266" width="50" height="38" rx="4" fill="#8f979e" />
        <path d="M130 270a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4v8h-50Z" fill="#c9d0d5" />
        <rect x="143" y="253" width="24" height="5" rx="2.500" fill="#8f979e" />
        <g transform="rotate(-2 244 280)">
          <rect x="204" y="248" width="80" height="62" rx="5" fill="#fff" />
          <text x="244" y="283" textAnchor="middle" fontSize="30" fontWeight="800" fill="#b5211a">1930</text>
          <text x="244" y="301" textAnchor="middle" fontSize="11.500" fontWeight="700" fill="#14110d">{u.helpline}</text>
        </g>
      </g>
      <g ref={cord} fill="none" strokeLinecap="round">
        <path d={start.cord} stroke="#59616a" strokeWidth="9" />
        <path d={start.cord} stroke="#c3cad0" strokeWidth="5" strokeDasharray="3 3.500" strokeLinecap="butt" />
      </g>
      <g className="jitter">
        <g ref={handset} transform={start.handset}>
          <path d="M58 74C38 120 38 210 58 256" fill="none" stroke="#14110d" strokeWidth="28" strokeLinecap="round" />
          <rect x="44" y="42" width="52" height="60" rx="17" fill="#14110d" />
          <rect x="44" y="228" width="52" height="60" rx="17" fill="#14110d" />
          <path d="M88 54v36M88 240v36" stroke="#4a443d" strokeWidth="6" strokeLinecap="round" />
          <path d="M50 88C36 128 36 202 50 242" fill="none" stroke="#6b645b" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

/** The handset alone, for buttons. Lying down means hang up. */
export function Handset({ down = false }: { down?: boolean }) {
  return (
    <svg className="handset" viewBox="0 0 24 24" aria-hidden="true">
      <path transform={down ? undefined : 'rotate(-90 12 12)'} fill="currentColor" d="M2.200 13.200C7.200 7.800 16.800 7.800 21.800 13.200c.5.500.5 1.200.1 1.800l-1.500 2.100c-.4.500-1 .7-1.600.5l-3-1.100c-.6-.2-.9-.7-.9-1.300v-1.700a10.500 10.500 0 0 0-5.800 0v1.700c0 .6-.4 1.100-.9 1.300l-3 1.100c-.6.200-1.200 0-1.600-.5L2.100 15c-.4-.6-.4-1.300.1-1.800Z" />
    </svg>
  )
}
