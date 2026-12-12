import { describe, expect, it } from 'vitest'
import { begin, choose, finish, hangUp, resultOf, weakSpot } from './engine'
import { scenarios } from './scenarios'

const get = (id: string) => scenarios.find((s) => s.id === id)!

describe.each(scenarios)('scenario $id', (s) => {
  it('reaches every node, and every node ends or offers a reply', () => {
    const seen = new Set<string>()
    const walk = (id: string) => {
      if (seen.has(id)) return
      seen.add(id)
      const n = s.nodes[id]
      expect(n, id).toBeDefined()
      expect(Boolean(n.end) !== Boolean(n.choices?.length), id).toBe(true)
      n.choices?.forEach((c) => walk(c.next))
    }
    walk('start')
    expect([...seen].sort()).toEqual(Object.keys(s.nodes).sort())
  })

  it('always offers a reply that does not give in', () => {
    for (const [id, n] of Object.entries(s.nodes))
      if (n.choices) expect(n.choices.some((c) => !c.fell), id).toBe(true)
  })
})

describe('outcomes', () => {
  it('counts hanging up on a scam as safe, even late', () => {
    const s = get('grandson')
    const c = choose(begin(), s.nodes.start.choices![0])
    const end = hangUp(s, c)
    expect(end.outcome).toBe('safe')
    expect(end.given).toHaveLength(1)
  })

  it('treats hanging up on the genuine call separately', () => {
    expect(hangUp(get('clinic'), begin()).outcome).toBe('hungup-genuine')
  })

  it('does not turn a loss into a win by hanging up afterwards', () => {
    const s = get('inspector')
    expect(hangUp(s, { ...begin(), nodeId: 'lost' }).outcome).toBe('lost')
  })

  it('does not call it safe once the savings are gone', () => {
    const s = get('stocks')
    let c = choose(begin(), s.nodes.start.choices![0])
    expect(hangUp(s, c).outcome).toBe('safe')
    c = choose(c, s.nodes.small.choices![0])
    expect(hangUp(s, c).outcome).toBe('lost')
  })

  it('records each tactic that worked once', () => {
    const s = get('inspector')
    let c = choose(begin(), s.nodes.start.choices![1])
    c = finish(s, choose(c, s.nodes.fix.choices![0]))
    expect(resultOf(c)).toEqual({ outcome: 'lost', fell: ['fear', 'authority'] })
  })

  it('finds the most common weak spot', () => {
    expect(weakSpot({})).toBeNull()
    expect(weakSpot({ a: { outcome: 'safe', fell: ['fear'] }, b: { outcome: 'lost', fell: ['urgency', 'fear'] } })).toBe('fear')
  })
})
