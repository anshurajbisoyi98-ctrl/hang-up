import { useEffect, useState } from 'react'
import type { Lang } from './i18n'

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

export const stopSpeaking = () => synth?.cancel()

/** Prefers Indian English, then any voice for the language, and voices that work offline over ones that do not. */
export function pickVoice<V extends { lang: string; localService: boolean }>(voices: V[], lang: Lang): V | null {
  const score = (v: V) => (v.lang.replace('_', '-') === `${lang}-IN` ? 2 : 0) + (v.localService ? 1 : 0)
  return voices.filter((v) => v.lang.startsWith(lang)).sort((a, b) => score(b) - score(a))[0] ?? null
}

/** Browsers load their voice list late, so this updates once it arrives. */
export function useVoice(lang: Lang): SpeechSynthesisVoice | null {
  const [voices, setVoices] = useState(() => synth?.getVoices() ?? [])
  useEffect(() => {
    if (!synth) return
    const update = () => setVoices(synth.getVoices())
    update()
    synth.addEventListener('voiceschanged', update)
    return () => synth.removeEventListener('voiceschanged', update)
  }, [])
  return pickVoice(voices, lang)
}

const readingTime = (text: string) => 900 + text.length * 38

/** Speaks, or without a voice waits about as long as reading takes. Always settles, even if the browser never reports the end. */
export function deliver(text: string, voice: SpeechSynthesisVoice | null, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    let timer = 0
    const done = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', stop)
      resolve()
    }
    const stop = () => {
      stopSpeaking()
      done()
    }
    if (signal.aborted) return resolve()
    signal.addEventListener('abort', stop)

    if (!voice || !synth) {
      timer = window.setTimeout(done, Math.min(readingTime(text), 3800))
      return
    }
    const line = new SpeechSynthesisUtterance(text)
    line.voice = voice
    line.lang = voice.lang
    line.onend = done
    line.onerror = done
    timer = window.setTimeout(done, readingTime(text) * 2.5)
    synth.speak(line)
  })
}
