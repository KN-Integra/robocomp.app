/* eslint-env jest */

import {
  CONTACT_FIELD_LIMITS,
  DEFAULT_MAIL_PREFERENCES,
  FALLBACK_MAIL_PREFERENCES,
  escapeHtml,
  isValidEmail,
  normalizeMailPreferences,
  sanitizeHeaderValue,
  validateContactForm
} from '../helpers/mailPreferences'

describe('mail preferences', () => {
  it('loads default mail preferences from content/preferences/mail.json', () => {
    expect(DEFAULT_MAIL_PREFERENCES.from).toBe('noreply@robocomp.dev')
    expect(DEFAULT_MAIL_PREFERENCES.fromName).toBe('Festiwal Robotyki ROBOCOMP')
    expect(DEFAULT_MAIL_PREFERENCES.contactForm.to).toBe('kontakt@robocomp.dev')
    expect(DEFAULT_MAIL_PREFERENCES.contactForm.confirmation.replyTo).toBe('kontakt@robocomp.dev')
    expect(DEFAULT_MAIL_PREFERENCES.contactForm.organizer.subjectPrefix).toBe('[ROBOCOMP Kontakt]')
    expect(DEFAULT_MAIL_PREFERENCES.contactForm.confirmation.heading).toEqual({
      pl: 'Dziękujemy za wiadomość',
      en: 'Thank you for your message'
    })
  })

  it('returns cloned fallback preferences for non-object root inputs', () => {
    for (const invalid of [null, undefined, 'invalid', 123, []]) {
      const normalized = normalizeMailPreferences(invalid)
      expect(normalized).toEqual(FALLBACK_MAIL_PREFERENCES)
      expect(normalized).not.toBe(FALLBACK_MAIL_PREFERENCES)
      expect(normalized.contactForm).not.toBe(FALLBACK_MAIL_PREFERENCES.contactForm)
    }
  })

  it('falls back on invalid emails or control characters while keeping valid overrides', () => {
    const normalized = normalizeMailPreferences({
      from: 'not-an-email',
      fromName: 'ROBOCOMP Team',
      contactForm: {
        to: 'organizers@robocomp.info',
        organizer: {
          subjectPrefix: 'bad\nheader',
          heading: 'Custom Heading',
          intro: 'Line 1\nLine 2',
          footer: ''
        },
        confirmation: {
          subjectPrefix: { pl: '[PL]', en: '[EN]' },
          heading: 'Single string heading',
          intro: { pl: '   ', en: '' }
        }
      }
    })

    expect(normalized.from).toBe(FALLBACK_MAIL_PREFERENCES.from)
    expect(normalized.fromName).toBe('ROBOCOMP Team')
    expect(normalized.contactForm.to).toBe('organizers@robocomp.info')
    expect(normalized.contactForm.organizer.subjectPrefix).toBe(
      FALLBACK_MAIL_PREFERENCES.contactForm.organizer.subjectPrefix
    )
    expect(normalized.contactForm.organizer.heading).toBe('Custom Heading')
    expect(normalized.contactForm.organizer.intro).toBe('Line 1\nLine 2')
    expect(normalized.contactForm.organizer.footer).toBe(FALLBACK_MAIL_PREFERENCES.contactForm.organizer.footer)
    expect(normalized.contactForm.confirmation.subjectPrefix).toEqual({ pl: '[PL]', en: '[EN]' })
    expect(normalized.contactForm.confirmation.heading).toEqual({
      pl: 'Single string heading',
      en: 'Single string heading'
    })
    expect(normalized.contactForm.confirmation.intro).toEqual(FALLBACK_MAIL_PREFERENCES.contactForm.confirmation.intro)
  })
})

describe('mail helpers and contact form validation', () => {
  it('validates email format and rejects control characters', () => {
    expect(isValidEmail('user@example.com')).toBe(true)
    expect(isValidEmail(' user.name+tag@sub.domain.pl ')).toBe(true)

    for (const invalid of ['', '   ', 'plainaddress', 'user@', '@example.com', 'a@b\nc.com', null, 42]) {
      expect(isValidEmail(invalid)).toBe(false)
    }
  })

  it('sanitizes header values and escapes HTML special characters', () => {
    expect(sanitizeHeaderValue('Hello\r\nBcc: evil@example.com\t!')).toBe('Hello Bcc: evil@example.com !')
    expect(escapeHtml('<script>alert("xss" & \'test\')</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;test&#39;)&lt;/script&gt;'
    )
  })

  it('accepts valid contact form submission and preserves multiline message', () => {
    const result = validateContactForm({
      name: '  Jan Kowalski  ',
      email: '  jan@example.com ',
      subject: '  Pytanie o zawody  ',
      message: 'Pierwsza linia\nDruga linia wiadomości.'
    })

    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
    expect(result.sanitized).toEqual({
      name: 'Jan Kowalski',
      email: 'jan@example.com',
      subject: 'Pytanie o zawody',
      message: 'Pierwsza linia\nDruga linia wiadomości.'
    })
  })

  it('rejects missing, too short, too long, invalid email, and header injection inputs', () => {
    const emptyResult = validateContactForm({})
    expect(emptyResult.valid).toBe(false)
    expect(emptyResult.errors).toEqual({
      name: 'required',
      email: 'required',
      subject: 'required',
      message: 'required'
    })

    const shortResult = validateContactForm({
      name: 'A',
      email: 'bad-email',
      subject: 'Hi',
      message: 'Short'
    })
    expect(shortResult.valid).toBe(false)
    expect(shortResult.errors).toEqual({
      name: 'tooShort',
      email: 'invalidEmail',
      subject: 'tooShort',
      message: 'tooShort'
    })

    const longAndControlResult = validateContactForm({
      name: 'Jan\nKowalski',
      email: 'jan@example.com',
      subject: 'x'.repeat(CONTACT_FIELD_LIMITS.subject.max + 1),
      message: 'm'.repeat(CONTACT_FIELD_LIMITS.message.max + 1)
    })
    expect(longAndControlResult.valid).toBe(false)
    expect(longAndControlResult.errors).toEqual({
      name: 'invalidChars',
      subject: 'tooLong',
      message: 'tooLong'
    })
  })
})
