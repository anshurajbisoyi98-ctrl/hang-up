import type { Tactic } from './types'

export const TACTICS: Record<Tactic, { name: string; how: string }> = {
  authority: { name: 'Borrowed authority', how: 'A title or a uniform makes questions feel rude. Anyone can say a title.' },
  fear: { name: 'Fear', how: 'A frightened person looks for the fastest way out, and the caller is offering one.' },
  urgency: { name: 'A ticking clock', how: 'The deadline exists so you have no time to check.' },
  isolation: { name: 'Keeping you alone', how: 'A second person would spot this in a minute, so the caller keeps them away.' },
  trust: { name: 'Borrowed trust', how: 'The caller leans on someone you already love or use.' },
  greed: { name: 'Easy money', how: 'The small win is the bait. Paying you a little makes you trust them with a lot.' },
  pity: { name: 'Your kindness', how: 'They need you to feel cruel for checking. Kind people can still check.' },
  confusion: { name: 'A false explanation', how: 'They explain your own phone to you, wrongly. A PIN, a scan or a shared screen never brings money in.' },
  sunk: { name: 'Money already in', how: 'What you have paid becomes the reason to pay more. It is gone either way.' },
}
