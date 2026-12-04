/* eslint-env jest */

import { DEFAULT_MAIL_PREFERENCES } from '../helpers/mailPreferences'
import { buildContactConfirmationMail, buildContactOrganizerMail } from '../server/mail_structure/contactMail'
import { createContactRateLimiter } from '../server/utils/contactRateLimit'

describe('contact mail builders', () => {
  const samplePayload = {
    name: 'Anna <Nowak>',
    email: 'anna@example.org',
    subject: 'Współpraca & Sponsoring',
    message: 'Linia 1 <script>alert(1)</script>\nLinia 2'
  }

  it('builds organizer notification mail with replyTo set to sender and escaped HTML', () => {
    const msg = buildContactOrganizerMail(DEFAULT_MAIL_PREFERENCES, samplePayload)

    expect(msg.from).toBe('"Festiwal Robotyki ROBOCOMP" <noreply@robocomp.dev>')
    expect(msg.to).toBe('kontakt@robocomp.dev')
    expect(msg.replyTo).toBe('"Anna <Nowak>" <anna@example.org>')
    expect(msg.subject).toBe('[ROBOCOMP Kontakt] Współpraca & Sponsoring')
    expect(msg.html).toContain('Nowa wiadomość z formularza kontaktowego')
    expect(msg.html).toContain('Anna &lt;Nowak&gt;')
    expect(msg.html).toContain('Linia 1 &lt;script&gt;alert(1)&lt;/script&gt;<br />Linia 2')
    expect(msg.html).not.toContain('<script>')
    expect(msg.text).toContain('anna@example.org')
  })

  it('builds localized confirmation mails in PL and EN with replyTo kontakt@robocomp.dev', () => {
    const plMail = buildContactConfirmationMail(DEFAULT_MAIL_PREFERENCES, samplePayload, 'pl')
    expect(plMail.from).toBe('"Festiwal Robotyki ROBOCOMP" <noreply@robocomp.dev>')
    expect(plMail.to).toBe('anna@example.org')
    expect(plMail.replyTo).toBe('kontakt@robocomp.dev')
    expect(plMail.subject).toBe('[ROBOCOMP] Potwierdzenie otrzymania wiadomości: Współpraca & Sponsoring')
    expect(plMail.html).toContain('Dziękujemy za wiadomość')
    expect(plMail.html).toContain('Podsumowanie przesłanej wiadomości:')

    const enMail = buildContactConfirmationMail(DEFAULT_MAIL_PREFERENCES, samplePayload, 'en')
    expect(enMail.replyTo).toBe('kontakt@robocomp.dev')
    expect(enMail.subject).toBe('[ROBOCOMP] Confirmation of your message: Współpraca & Sponsoring')
    expect(enMail.html).toContain('Thank you for your message')
    expect(enMail.html).toContain('Summary of your message:')
    expect(enMail.html).toContain('Full name:')
  })
})

describe('contact rate limiter', () => {
  it('allows up to maxRequests within window, blocks excess, and resets after window expires', () => {
    const limiter = createContactRateLimiter({ windowMs: 10000, maxRequests: 2 })

    expect(limiter.check('1.2.3.4', 1000)).toEqual({ allowed: true, retryAfterSeconds: 0 })
    expect(limiter.check('1.2.3.4', 2000)).toEqual({ allowed: true, retryAfterSeconds: 0 })

    const blocked = limiter.check('1.2.3.4', 3000)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBe(8)

    expect(limiter.check('5.6.7.8', 3000)).toEqual({ allowed: true, retryAfterSeconds: 0 })

    expect(limiter.check('1.2.3.4', 11001)).toEqual({ allowed: true, retryAfterSeconds: 0 })
  })
})
