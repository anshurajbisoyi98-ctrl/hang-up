import type { CallNode, Choice, Line, Scenario, Tactic } from './types'

export type Outcome = 'safe' | 'lost' | 'genuine' | 'hungup-genuine'

export interface Entry {
  who: 'them' | 'you'
  text: string
  tactic?: Tactic
  aside?: boolean
  act?: boolean
  fell?: Tactic
  good?: string
}

export interface CallState {
  nodeId: string
  log: Entry[]
  given: string[]
  outcome: Outcome | null
}

export interface Result {
  outcome: Outcome
  fell: Tactic[]
}

export const begin = (): CallState => ({ nodeId: 'start', log: [], given: [], outcome: null })

export const nodeOf = (s: Scenario, c: CallState): CallNode => s.nodes[c.nodeId]

export const hear = (c: CallState, line: Line): CallState => ({
  ...c,
  log: [...c.log, { who: 'them', text: line.text, tactic: line.tactic, aside: line.aside }],
})

export const choose = (c: CallState, choice: Choice): CallState => ({
  ...c,
  nodeId: choice.next,
  given: choice.gives && !c.given.includes(choice.gives) ? [...c.given, choice.gives] : c.given,
  log: [...c.log, { who: 'you', text: choice.say, act: choice.act, fell: choice.fell, good: choice.good }],
})

export const finish = (s: Scenario, c: CallState): CallState => ({ ...c, outcome: nodeOf(s, c).end ?? null })

/** Hanging up is always allowed, and always ends the call. */
export const hangUp = (s: Scenario, c: CallState): CallState => ({
  ...c,
  outcome: nodeOf(s, c).end ?? (s.genuine ? 'hungup-genuine' : nodeOf(s, c).sunk ? 'lost' : 'safe'),
  log: [...c.log, { who: 'you', text: s.channel === 'chat' ? 'Left the chat' : 'Hung up', act: true }],
})

export const resultOf = (c: CallState): Result => ({
  outcome: c.outcome!,
  fell: [...new Set(c.log.flatMap((e) => (e.fell ? [e.fell] : [])))],
})

/** The tactic that worked most often across calls, if any. */
export function weakSpot(results: Record<string, Result>): Tactic | null {
  const counts = new Map<Tactic, number>()
  for (const r of Object.values(results)) for (const t of r.fell) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}
