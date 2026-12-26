import { flushSync } from 'react-dom'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Changes screen with a short cross-fade, and carries the telephone across when both screens have one. */
export function swapScreen(change: () => void) {
  if (!document.startViewTransition || calm() || document.hidden) return change()
  const move = document.startViewTransition(() => flushSync(change))
  // Skipped when another screen is chosen first. The change itself still happens.
  move.ready.catch(() => {})
}

export const buzz = (pattern: number | number[]) => {
  // Browsers refuse, and log an error, until the page has been touched.
  if (!calm() && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern)
}
