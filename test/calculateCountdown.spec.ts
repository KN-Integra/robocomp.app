/* eslint-env jest */

import calculateCountdown, { calculateCountdownParts } from '../helpers/calculateCountdown'

const MS_PER_SECOND = 1000
const MS_PER_MINUTE = MS_PER_SECOND * 60
const MS_PER_HOUR = MS_PER_MINUTE * 60
const MS_PER_DAY = MS_PER_HOUR * 24

describe('calculateCountdownParts', () => {
  it('computes padded days, hours, minutes, and seconds for future dates', () => {
    const now = new Date('2026-11-01T10:00:00.000Z')
    const eventDate = new Date(
      now.getTime() + 2 * MS_PER_DAY + 3 * MS_PER_HOUR + 4 * MS_PER_MINUTE + 5 * MS_PER_SECOND + 750
    )

    expect(calculateCountdownParts(eventDate, now)).toEqual({
      days: '02',
      hours: '03',
      minutes: '04',
      seconds: '05',
      isExpired: false
    })
  })

  it('expands days naturally to 3+ digits when remaining days >= 100', () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    const eventDate = new Date(
      now.getTime() + 105 * MS_PER_DAY + 14 * MS_PER_HOUR + 9 * MS_PER_MINUTE + 8 * MS_PER_SECOND
    )

    expect(calculateCountdownParts(eventDate, now)).toEqual({
      days: '105',
      hours: '14',
      minutes: '09',
      seconds: '08',
      isExpired: false
    })
  })

  it('returns non-expired zero parts when less than one second remains', () => {
    const now = new Date('2026-11-01T10:00:00.000Z')
    const eventDate = new Date(now.getTime() + 500)

    expect(calculateCountdownParts(eventDate, now)).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: false
    })
  })

  it('returns expired zeroed parts at exact zero remaining time and for past dates', () => {
    const now = new Date('2026-11-01T10:00:00.000Z')

    expect(calculateCountdownParts(new Date(now.getTime()), now)).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: true
    })

    expect(calculateCountdownParts(new Date(now.getTime() - 1000), now)).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: true
    })
  })

  it('returns expired zeroed parts for invalid dates', () => {
    const now = new Date('2026-11-01T10:00:00.000Z')

    expect(calculateCountdownParts(new Date('not-a-date'), now)).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: true
    })
  })

  it('defaults now to current time when omitted', () => {
    const pastResult = calculateCountdownParts(new Date(Date.now() - 60 * MS_PER_SECOND))
    expect(pastResult).toEqual({
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isExpired: true
    })

    const futureResult = calculateCountdownParts(new Date(Date.now() + 3 * MS_PER_DAY + 5 * MS_PER_SECOND))
    expect(futureResult.isExpired).toBe(false)
    expect(futureResult.days).toBe('03')
  })
})

describe('calculateCountdown', () => {
  it('returns 00:00:00:00 for past dates', () => {
    expect(calculateCountdown(new Date(Date.now() - 10 * MS_PER_SECOND))).toBe('00:00:00:00')
  })

  it('formats future dates >= 1 day as DD:HH:MM:SS', () => {
    const target = new Date(Date.now() + 2 * MS_PER_DAY + 3 * MS_PER_HOUR + 4 * MS_PER_MINUTE + 10.5 * MS_PER_SECOND)
    expect(calculateCountdown(target)).toMatch(/^02:03:04:(09|10)$/)
  })

  it('formats future dates under 1 day as HH:MM:SS.mmm', () => {
    const target = new Date(Date.now() + 3 * MS_PER_HOUR + 4 * MS_PER_MINUTE + 10.5 * MS_PER_SECOND)
    expect(calculateCountdown(target)).toMatch(/^03:04:(09|10)\.\d{3}$/)
  })
})
