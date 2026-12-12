const pad = (n: number) => String(n).padStart(2, '0')
const escape = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

/** Calendar lines may hold 75 bytes; longer ones continue on the next line after a space. */
function fold(line: string): string {
  const bytes = new TextEncoder()
  const out: string[] = []
  let current = ''
  for (const ch of line) {
    if (bytes.encode(current + ch).length > (out.length ? 74 : 75)) {
      out.push(current)
      current = ''
    }
    current += ch
  }
  return [...out, current].join('\r\n ')
}

/** Eleven in the morning, every two weeks, six times. Practice fades within weeks, so one reminder is not enough. */
export function reminder(title: string, url: string, now = new Date()): string {
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14)
  const day = `${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}`
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hang Up//EN', 'BEGIN:VEVENT',
    `UID:${stamp}@hang-up`, `DTSTAMP:${stamp}`,
    `DTSTART:${day}T110000`, `DTEND:${day}T111000`, 'RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=6',
    `SUMMARY:${escape(title)}`, `DESCRIPTION:${escape(url)}`, `URL:${url}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}

export function downloadReminder(title: string, url: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([reminder(title, url)], { type: 'text/calendar' }))
  link.download = 'hang-up.ics'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
