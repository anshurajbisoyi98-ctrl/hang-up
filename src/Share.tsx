import { useText } from './i18n'

/** Opens the device's own share menu, or WhatsApp where there is none. Nothing is sent until the person picks someone. */
export function SendButton({ text, label }: { text: string; label: string }) {
  const message = `${text}\n${location.origin}${location.pathname}`
  return (
    <a
      className="button answer"
      href={`https://wa.me/?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => {
        if (!navigator.share) return
        e.preventDefault()
        navigator.share({ text: message }).catch(() => {
          /* Closed without sending. */
        })
      }}
    >
      {label}
    </a>
  )
}

/** Worded as "I found this hard", because being told you are an easy target ends the conversation. */
export function Share() {
  const { u } = useText()
  return (
    <section className="share" aria-labelledby="share">
      <h2 id="share">{u.shareH}</h2>
      <p>{u.shareP}</p>
      <blockquote>{u.shareMsg}</blockquote>
      <SendButton text={u.shareMsg} label={u.shareB} />
    </section>
  )
}
