const MS_PER_SECOND = 1000
const MS_PER_MINUTE = MS_PER_SECOND * 60
const MS_PER_HOUR = MS_PER_MINUTE * 60
const MS_PER_DAY = MS_PER_HOUR * 24

export interface CountdownParts {
  days: string
  hours: string
  minutes: string
  seconds: string
  isExpired: boolean
}

export function calculateCountdownParts(eventDate: Date, now: Date = new Date()): CountdownParts {
  const eventMs = eventDate.getTime()
  const nowMs = now.getTime()

  if (Number.isNaN(eventMs) || Number.isNaN(nowMs) || eventMs <= nowMs) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: true
    }
  }

  const delta = eventMs - nowMs
  const days = Math.floor(delta / MS_PER_DAY)
  const hours = Math.floor((delta % MS_PER_DAY) / MS_PER_HOUR)
  const minutes = Math.floor((delta % MS_PER_HOUR) / MS_PER_MINUTE)
  const seconds = Math.floor((delta % MS_PER_MINUTE) / MS_PER_SECOND)

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isExpired: false
  }
}

export default function calculateCountdown(eventDate: Date): string {
  const delta = eventDate.getTime() - new Date().getTime()

  if (delta < 0) {
    return '00:00:00:00'
  }

  const days = Math.floor(delta / MS_PER_DAY)
  const hours = Math.floor((delta % MS_PER_DAY) / MS_PER_HOUR)
  const minutes = Math.floor((delta % MS_PER_HOUR) / MS_PER_MINUTE)
  const seconds = Math.floor((delta % MS_PER_MINUTE) / MS_PER_SECOND)
  const milliseconds = Math.floor(delta % MS_PER_SECOND)

  const daysStr = String(days).padStart(2, '0')
  const hoursStr = String(hours).padStart(2, '0')
  const minutesStr = String(minutes).padStart(2, '0')
  const secondsStr = String(seconds).padStart(2, '0')
  const millisecondsStr = String(milliseconds).padStart(3, '0')

  if (days > 0) {
    return `${daysStr}:${hoursStr}:${minutesStr}:${secondsStr}`
  }

  return `${hoursStr}:${minutesStr}:${secondsStr}.${millisecondsStr}`
}
