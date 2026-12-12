import { describe, expect, it } from 'vitest'
import { begin, choose, finish, hangUp, hear, resultOf } from './engine'
import { reminder } from './calendar'
import { hi } from './hi'
import { ui } from './i18n'
import { scenarios } from './scenarios'
import { parseResults } from './storage'
import { TACTICS } from './tactics'
import type { CallState } from './engine'
import { pickVoice } from './voice'

describe('every possible conversation', () => {
  it.each(scenarios)('$id ends correctly, whatever is said and whenever the person hangs up', (s) => {
    let endings = 0
    const walk = (c: CallState, depth: number) => {
      expect(depth, 'conversation loops').toBeLessThan(12)
      const node = s.nodes[c.nodeId]
      const heard = node.lines.reduce(hear, c)
      if (node.end) {
        endings++
        const end = finish(s, heard)
        expect(end.outcome).toBe(node.end)
        expect(node.end === 'genuine').toBe(s.genuine)
        if (node.end === 'lost') {
          expect(end.given.length).toBeGreaterThan(0)
          expect(resultOf(end).fell.length).toBeGreaterThan(0)
        }
        return
      }
      expect(hangUp(s, heard).outcome).toBe(s.genuine ? 'hungup-genuine' : node.sunk ? 'lost' : 'safe')
      node.choices!.forEach((choice) => walk(choose(heard, choice), depth + 1))
    }
    walk(begin(), 0)
    expect(endings).toBeGreaterThan(1)
  })
})

describe('Hindi', () => {
  const needed = new Set<string>(['Hung up', 'Left the chat'])
  for (const t of Object.values(TACTICS)) needed.add(t.name).add(t.how)
  for (const s of scenarios) {
    for (const x of [s.caller, s.detail, s.day, s.tell, s.check, s.script]) needed.add(x)
    if (!/^\d/.test(s.when)) needed.add(s.when)
    for (const n of Object.values(s.nodes)) {
      n.lines.forEach((l) => needed.add(l.text))
      if (n.nudge) needed.add(n.nudge.text)
      n.choices?.forEach((c) => [c.say, c.gives, c.good].forEach((x) => x && needed.add(x)))
    }
  }
  it('covers every line, with nothing left over', () => {
    expect([...needed].filter((x) => !hi[x])).toEqual([])
    expect(Object.keys(hi).filter((x) => !needed.has(x))).toEqual([])
  })
  it('keeps the same placeholders', () => {
    for (const k of Object.keys(ui.en) as (keyof typeof ui.en)[]) expect(ui.hi[k].includes('{t}'), k).toBe(ui.en[k].includes('{t}'))
  })
})

describe('saved results', () => {
  it.each([null, '', 'null', '[]', '3', '{"bank":null}', '{"bank":{"outcome":"x","fell":[]}}', '{"bank":{"outcome":"safe","fell":["toString"]}}', '{"gone":{"outcome":"safe","fell":[]}}'])(
    'ignores unusable data: %s',
    (raw) => expect(parseResults(raw)).toEqual({}),
  )
  it('keeps good data', () => {
    const good = { bank: { outcome: 'lost', fell: ['urgency'] } }
    expect(parseResults(JSON.stringify(good))).toEqual(good)
  })
})

describe('the mix of callers', () => {
  it('puts a genuine caller in every day, so practice does not teach people to distrust everyone', () => {
    for (const day of new Set(scenarios.map((s) => s.day))) expect(scenarios.some((s) => s.day === day && s.genuine), day).toBe(true)
  })
  it('never has a genuine caller use a trick, and never marks a reply to one as a mistake', () => {
    for (const s of scenarios.filter((s) => s.genuine))
      for (const n of Object.values(s.nodes)) {
        expect([...n.lines, n.nudge].some((l) => l?.tactic), s.id).toBe(false)
        expect(n.choices?.some((c) => c.fell || c.gives) ?? false, s.id).toBe(false)
      }
  })
})

describe('reminder', () => {
  const ics = reminder(ui.hi.remindTitle, 'https://example.com/', new Date(2026, 11, 25))
  it('starts two weeks later, across a new year, and repeats', () => {
    expect(ics).toContain('DTSTART:20270108T110000')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=6')
  })
  it('keeps every line within the 75 bytes calendars allow', () => {
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
})

describe('voice choice', () => {
  const v = (lang: string, localService = true) => ({ lang, localService })
  it('prefers Indian voices, then offline ones', () => {
    expect(pickVoice([v('en-US'), v('en-IN'), v('hi-IN')], 'en')?.lang).toBe('en-IN')
    expect(pickVoice([v('hi-IN', false), v('hi-IN')], 'hi')?.localService).toBe(true)
  })
  it('stays silent rather than reading Hindi in an English voice', () => {
    expect(pickVoice([v('en-US')], 'hi')).toBeNull()
  })
})
