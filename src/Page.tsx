import { useEffect, useRef, type ReactNode } from 'react'
import { useText } from './i18n'

/** A page that is not a call: a way back, a heading that takes focus, and one line of reassurance. */
export function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const { u } = useText()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  return (
    <main className="debrief page">
      <header className="band">
        <a className="text" href="#/">{u.back}</a>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <p>{lead}</p>
      </header>
      {children}
    </main>
  )
}
