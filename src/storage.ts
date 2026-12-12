import type { Result } from './engine'
import { scenarios } from './scenarios'
import { TACTICS } from './tactics'

const OUTCOMES = ['safe', 'lost', 'genuine', 'hungup-genuine']

/** Keeps only entries this version understands, so old or damaged data can never break the page. */
export function parseResults(raw: string | null): Record<string, Result> {
  try {
    const data = JSON.parse(raw ?? '{}')
    if (!data || typeof data !== 'object') return {}
    return Object.fromEntries(
      scenarios.flatMap(({ id }) => {
        const r = data[id]
        const ok = r && OUTCOMES.includes(r.outcome) && Array.isArray(r.fell) && r.fell.every((f: string) => Object.hasOwn(TACTICS, f))
        return ok ? [[id, r as Result]] : []
      }),
    )
  } catch {
    return {}
  }
}
