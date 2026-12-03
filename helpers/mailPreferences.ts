import mailJson from '../content/preferences/mail.json'

import type { LocalizedValue } from './i18n'

export interface ContactOrganizerMailTemplate {
  subjectPrefix: string
  heading: string
  intro: string
  footer: string
}

export interface ContactConfirmationMailTemplate {
  replyTo?: string
  subjectPrefix: LocalizedValue
  heading: LocalizedValue
  intro: LocalizedValue
  summaryHeading: LocalizedValue
  footer: LocalizedValue
}

export interface ContactFormMailConfig {
  to: string
  organizer: ContactOrganizerMailTemplate
  confirmation: ContactConfirmationMailTemplate
}

export interface MailPreferences {
  from: string
  fromName: string
  contactForm: ContactFormMailConfig
}

export interface ContactFormInput {
  name?: unknown
  email?: unknown
  subject?: unknown
  message?: unknown
  website?: unknown
  locale?: unknown
}

export type ContactFormField = 'name' | 'email' | 'subject' | 'message'

export type ContactValidationErrorCode = 'required' | 'tooShort' | 'tooLong' | 'invalidEmail' | 'invalidChars'

export interface SanitizedContactPayload {
  name: string
  email: string
  subject: string
  message: string
}

export interface ContactValidationResult {
  valid: boolean
  errors: Partial<Record<ContactFormField, ContactValidationErrorCode>>
  sanitized: SanitizedContactPayload
}

export const CONTACT_FIELD_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 5000 }
} as const

export const FALLBACK_MAIL_PREFERENCES: MailPreferences = {
  from: 'noreply@example.com',
  fromName: 'Festiwal Robotyki ROBOCOMP',
  contactForm: {
    to: 'kontakt@example.com',
    organizer: {
      subjectPrefix: '[ROBOCOMP Kontakt]',
      heading: 'Nowa wiadomość z formularza kontaktowego',
      intro: 'Otrzymano nową wiadomość wysłaną przez formularz kontaktowy na stronie ROBOCOMP.',
      footer: 'Odpowiedz bezpośrednio na tę wiadomość, aby skontaktować się z nadawcą.'
    },
    confirmation: {
      replyTo: 'kontakt@robocomp.dev',
      subjectPrefix: {
        pl: '[ROBOCOMP] Potwierdzenie otrzymania wiadomości:',
        en: '[ROBOCOMP] Confirmation of your message:'
      },
      heading: {
        pl: 'Dziękujemy za wiadomość',
        en: 'Thank you for your message'
      },
      intro: {
        pl: 'Otrzymaliśmy Twoją wiadomość i odpowiemy na nią najszybciej jak to możliwe.',
        en: 'We have received your message and will get back to you as soon as possible.'
      },
      summaryHeading: {
        pl: 'Podsumowanie przesłanej wiadomości:',
        en: 'Summary of your message:'
      },
      footer: {
        pl: 'Pozdrawiamy,\nZespół Organizacyjny Festiwalu Robotyki ROBOCOMP',
        en: 'Best regards,\nROBOCOMP Robotics Festival Organizing Team'
      }
    }
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code <= 31 || code === 127) {
      return true
    }
  }
  return false
}

function hasForbiddenBodyControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code === 10 || code === 13) {
      continue
    }
    if (code <= 31 || code === 127) {
      return true
    }
  }
  return false
}

function cloneLocalizedValue(value: LocalizedValue): LocalizedValue {
  return {
    ...(typeof value.pl === 'string' ? { pl: value.pl } : {}),
    ...(typeof value.en === 'string' ? { en: value.en } : {})
  }
}

function cloneMailPreferences(prefs: MailPreferences): MailPreferences {
  return {
    from: prefs.from,
    fromName: prefs.fromName,
    contactForm: {
      to: prefs.contactForm.to,
      organizer: { ...prefs.contactForm.organizer },
      confirmation: {
        ...(typeof prefs.contactForm.confirmation.replyTo === 'string'
          ? { replyTo: prefs.contactForm.confirmation.replyTo }
          : {}),
        subjectPrefix: cloneLocalizedValue(prefs.contactForm.confirmation.subjectPrefix),
        heading: cloneLocalizedValue(prefs.contactForm.confirmation.heading),
        intro: cloneLocalizedValue(prefs.contactForm.confirmation.intro),
        summaryHeading: cloneLocalizedValue(prefs.contactForm.confirmation.summaryHeading),
        footer: cloneLocalizedValue(prefs.contactForm.confirmation.footer)
      }
    }
  }
}

function normalizeEmailSetting(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') {
    return fallback
  }
  const trimmed = raw.trim()
  return isValidEmail(trimmed) ? trimmed : fallback
}

function normalizeTextSetting(raw: unknown, fallback: string, allowNewlines = false, maxLength = 1000): string {
  if (typeof raw !== 'string') {
    return fallback
  }
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > maxLength) {
    return fallback
  }
  const invalidControl = allowNewlines ? hasForbiddenBodyControlChar(trimmed) : hasControlCharacter(trimmed)
  return invalidControl ? fallback : trimmed
}

function normalizeLocalizedMailSetting(
  raw: unknown,
  fallback: LocalizedValue,
  allowNewlines = false,
  maxLength = 1000
): LocalizedValue {
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    const invalidControl = allowNewlines ? hasForbiddenBodyControlChar(trimmed) : hasControlCharacter(trimmed)
    if (trimmed && trimmed.length <= maxLength && !invalidControl) {
      return { pl: trimmed, en: trimmed }
    }
    return cloneLocalizedValue(fallback)
  }

  if (!isRecord(raw)) {
    return cloneLocalizedValue(fallback)
  }

  const plValid =
    typeof raw.pl === 'string' &&
    raw.pl.trim().length > 0 &&
    raw.pl.trim().length <= maxLength &&
    !(allowNewlines ? hasForbiddenBodyControlChar(raw.pl.trim()) : hasControlCharacter(raw.pl.trim()))
      ? raw.pl.trim()
      : undefined

  const enValid =
    typeof raw.en === 'string' &&
    raw.en.trim().length > 0 &&
    raw.en.trim().length <= maxLength &&
    !(allowNewlines ? hasForbiddenBodyControlChar(raw.en.trim()) : hasControlCharacter(raw.en.trim()))
      ? raw.en.trim()
      : undefined

  if (!plValid && !enValid) {
    return cloneLocalizedValue(fallback)
  }

  return {
    ...(plValid !== undefined ? { pl: plValid } : {}),
    ...(enValid !== undefined ? { en: enValid } : {})
  }
}

/**
 * Validates whether a candidate value is a safe, well-formed email address.
 *
 * @param {unknown} value Email address candidate
 * @returns {boolean} True when valid
 */
export function isValidEmail(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false
  }
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > CONTACT_FIELD_LIMITS.email.max || hasControlCharacter(trimmed)) {
    return false
  }
  return EMAIL_RE.test(trimmed)
}

/**
 * Removes CR/LF and control characters and collapses whitespace for safe email header use.
 *
 * @param {string} value Raw header string
 * @returns {string} Sanitized single-line header string
 */
export function sanitizeHeaderValue(value: string): string {
  let result = ''
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code <= 31 || code === 127) {
      result += ' '
    } else {
      result += value[i]
    }
  }
  return result.replace(/\s+/g, ' ').trim()
}

/**
 * Escapes HTML special characters to prevent markup injection in HTML emails.
 *
 * @param {string} value Raw text
 * @returns {string} HTML-escaped string
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Normalizes mail preferences loaded from JSON against a fallback configuration.
 *
 * @param {unknown} raw Raw JSON payload
 * @param {MailPreferences} [fallback] Fallback mail preferences
 * @returns {MailPreferences} Validated mail preferences
 */
export function normalizeMailPreferences(
  raw: unknown,
  fallback: MailPreferences = FALLBACK_MAIL_PREFERENCES
): MailPreferences {
  if (!isRecord(raw)) {
    return cloneMailPreferences(fallback)
  }

  const rawContactForm = isRecord(raw.contactForm) ? raw.contactForm : {}
  const rawOrganizer = isRecord(rawContactForm.organizer) ? rawContactForm.organizer : {}
  const rawConfirmation = isRecord(rawContactForm.confirmation) ? rawContactForm.confirmation : {}

  return {
    from: normalizeEmailSetting(raw.from, fallback.from),
    fromName: normalizeTextSetting(raw.fromName, fallback.fromName, false, 120),
    contactForm: {
      to: normalizeEmailSetting(rawContactForm.to, fallback.contactForm.to),
      organizer: {
        subjectPrefix: normalizeTextSetting(
          rawOrganizer.subjectPrefix,
          fallback.contactForm.organizer.subjectPrefix,
          false,
          120
        ),
        heading: normalizeTextSetting(rawOrganizer.heading, fallback.contactForm.organizer.heading, false, 200),
        intro: normalizeTextSetting(rawOrganizer.intro, fallback.contactForm.organizer.intro, true, 1000),
        footer: normalizeTextSetting(rawOrganizer.footer, fallback.contactForm.organizer.footer, true, 1000)
      },
      confirmation: {
        replyTo: normalizeEmailSetting(
          rawConfirmation.replyTo,
          fallback.contactForm.confirmation.replyTo ?? fallback.contactForm.to
        ),
        subjectPrefix: normalizeLocalizedMailSetting(
          rawConfirmation.subjectPrefix,
          fallback.contactForm.confirmation.subjectPrefix,
          false,
          120
        ),
        heading: normalizeLocalizedMailSetting(
          rawConfirmation.heading,
          fallback.contactForm.confirmation.heading,
          false,
          200
        ),
        intro: normalizeLocalizedMailSetting(
          rawConfirmation.intro,
          fallback.contactForm.confirmation.intro,
          true,
          1000
        ),
        summaryHeading: normalizeLocalizedMailSetting(
          rawConfirmation.summaryHeading,
          fallback.contactForm.confirmation.summaryHeading,
          false,
          200
        ),
        footer: normalizeLocalizedMailSetting(
          rawConfirmation.footer,
          fallback.contactForm.confirmation.footer,
          true,
          1000
        )
      }
    }
  }
}

export const DEFAULT_MAIL_PREFERENCES: MailPreferences = normalizeMailPreferences(mailJson, FALLBACK_MAIL_PREFERENCES)

/**
 * Validates and trims contact form fields shared by the UI component and API handler.
 *
 * @param {unknown} input Raw form input object
 * @returns {ContactValidationResult} Validation state, error codes per field, and sanitized values
 */
export function validateContactForm(input: unknown): ContactValidationResult {
  const source = isRecord(input) ? input : {}

  const rawName = typeof source.name === 'string' ? source.name : ''
  const rawEmail = typeof source.email === 'string' ? source.email : ''
  const rawSubject = typeof source.subject === 'string' ? source.subject : ''
  const rawMessage = typeof source.message === 'string' ? source.message : ''

  const name = rawName.trim()
  const email = rawEmail.trim()
  const subject = rawSubject.trim()
  const message = rawMessage.trim()

  const errors: Partial<Record<ContactFormField, ContactValidationErrorCode>> = {}

  if (!name) {
    errors.name = 'required'
  } else if (hasControlCharacter(name)) {
    errors.name = 'invalidChars'
  } else if (name.length < CONTACT_FIELD_LIMITS.name.min) {
    errors.name = 'tooShort'
  } else if (name.length > CONTACT_FIELD_LIMITS.name.max) {
    errors.name = 'tooLong'
  }

  if (!email) {
    errors.email = 'required'
  } else if (!isValidEmail(email)) {
    errors.email = 'invalidEmail'
  }

  if (!subject) {
    errors.subject = 'required'
  } else if (hasControlCharacter(subject)) {
    errors.subject = 'invalidChars'
  } else if (subject.length < CONTACT_FIELD_LIMITS.subject.min) {
    errors.subject = 'tooShort'
  } else if (subject.length > CONTACT_FIELD_LIMITS.subject.max) {
    errors.subject = 'tooLong'
  }

  if (!message) {
    errors.message = 'required'
  } else if (hasForbiddenBodyControlChar(message)) {
    errors.message = 'invalidChars'
  } else if (message.length < CONTACT_FIELD_LIMITS.message.min) {
    errors.message = 'tooShort'
  } else if (message.length > CONTACT_FIELD_LIMITS.message.max) {
    errors.message = 'tooLong'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      email,
      subject,
      message
    }
  }
}
