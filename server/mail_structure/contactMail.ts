import { pickLocalizedText } from '~/helpers/i18n'
import { escapeHtml, sanitizeHeaderValue } from '~/helpers/mailPreferences'

import type { Transporter } from 'nodemailer'
import type { Locale } from '~/helpers/i18n'
import type { MailPreferences, SanitizedContactPayload } from '~/helpers/mailPreferences'

export interface BuiltMailMessage {
  from: string
  to: string
  replyTo: string
  subject: string
  text: string
  html: string
}

function formatFromHeader(prefs: MailPreferences): string {
  const safeName = sanitizeHeaderValue(prefs.fromName).replace(/"/g, '')
  const safeFrom = sanitizeHeaderValue(prefs.from)
  return safeName ? `"${safeName}" <${safeFrom}>` : safeFrom
}

function formatReplyToHeader(name: string, email: string): string {
  const safeName = sanitizeHeaderValue(name).replace(/"/g, '')
  const safeEmail = sanitizeHeaderValue(email)
  return safeName ? `"${safeName}" <${safeEmail}>` : safeEmail
}

function multilineToHtml(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br />')
}

/**
 * Builds the contact form notification email addressed to the event organizers.
 *
 * @param {MailPreferences} prefs Mail configuration loaded from preferences
 * @param {SanitizedContactPayload} payload Validated contact form submission
 * @returns {BuiltMailMessage} Nodemailer-ready message payload
 */
export function buildContactOrganizerMail(prefs: MailPreferences, payload: SanitizedContactPayload): BuiltMailMessage {
  const { organizer, to } = prefs.contactForm
  const safeSubject = sanitizeHeaderValue(payload.subject)
  const subjectPrefix = sanitizeHeaderValue(organizer.subjectPrefix)
  const subject = subjectPrefix ? `${subjectPrefix} ${safeSubject}` : safeSubject

  const html = `
    <div style="font-family: sans-serif; line-height: 1.5; color: #1c1d22;">
      <h2>${escapeHtml(organizer.heading)}</h2>
      <p>${multilineToHtml(organizer.intro)}</p>
      <ul>
        <li><strong>Imię i nazwisko:</strong> ${escapeHtml(payload.name)}</li>
        <li><strong>Adres e-mail:</strong> ${escapeHtml(payload.email)}</li>
        <li><strong>Tytuł:</strong> ${escapeHtml(payload.subject)}</li>
      </ul>
      <h3>Treść wiadomości</h3>
      <p style="white-space: pre-line;">${multilineToHtml(payload.message)}</p>
      <hr style="border: none; border-top: 1px solid #d9d9d9; margin: 16px 0;" />
      <p style="font-size: 0.9em; color: #555;">${multilineToHtml(organizer.footer)}</p>
    </div>
  `.trim()

  const text = [
    organizer.heading,
    '',
    organizer.intro,
    '',
    `Imię i nazwisko: ${payload.name}`,
    `Adres e-mail: ${payload.email}`,
    `Tytuł: ${payload.subject}`,
    '',
    'Treść wiadomości:',
    payload.message,
    '',
    '---',
    organizer.footer
  ].join('\n')

  return {
    from: formatFromHeader(prefs),
    to: sanitizeHeaderValue(to),
    replyTo: formatReplyToHeader(payload.name, payload.email),
    subject,
    text,
    html
  }
}

/**
 * Builds the localized automatic confirmation email addressed to the contact form sender.
 *
 * @param {MailPreferences} prefs Mail configuration loaded from preferences
 * @param {SanitizedContactPayload} payload Validated contact form submission
 * @param {Locale} locale Active user locale ('pl' | 'en')
 * @returns {BuiltMailMessage} Nodemailer-ready message payload
 */
export function buildContactConfirmationMail(
  prefs: MailPreferences,
  payload: SanitizedContactPayload,
  locale: Locale
): BuiltMailMessage {
  const { confirmation, to } = prefs.contactForm
  const subjectPrefix = sanitizeHeaderValue(pickLocalizedText(confirmation.subjectPrefix, locale))
  const heading = pickLocalizedText(confirmation.heading, locale)
  const intro = pickLocalizedText(confirmation.intro, locale)
  const summaryHeading = pickLocalizedText(confirmation.summaryHeading, locale)
  const footer = pickLocalizedText(confirmation.footer, locale)

  const safeSubject = sanitizeHeaderValue(payload.subject)
  const subject = subjectPrefix ? `${subjectPrefix} ${safeSubject}` : safeSubject

  const nameLabel = locale === 'en' ? 'Full name' : 'Imię i nazwisko'
  const titleLabel = locale === 'en' ? 'Subject' : 'Tytuł'
  const messageLabel = locale === 'en' ? 'Message' : 'Treść'

  const html = `
    <div style="font-family: sans-serif; line-height: 1.5; color: #1c1d22;">
      <h2>${escapeHtml(heading)}</h2>
      <p>${multilineToHtml(intro)}</p>
      <h3>${escapeHtml(summaryHeading)}</h3>
      <ul>
        <li><strong>${nameLabel}:</strong> ${escapeHtml(payload.name)}</li>
        <li><strong>${titleLabel}:</strong> ${escapeHtml(payload.subject)}</li>
      </ul>
      <p><strong>${messageLabel}:</strong></p>
      <p style="white-space: pre-line;">${multilineToHtml(payload.message)}</p>
      <br />
      <p>${multilineToHtml(footer)}</p>
    </div>
  `.trim()

  const text = [
    heading,
    '',
    intro,
    '',
    summaryHeading,
    `${nameLabel}: ${payload.name}`,
    `${titleLabel}: ${payload.subject}`,
    `${messageLabel}:`,
    payload.message,
    '',
    footer
  ].join('\n')

  return {
    from: formatFromHeader(prefs),
    to: sanitizeHeaderValue(payload.email),
    replyTo: sanitizeHeaderValue(confirmation.replyTo || to),
    subject,
    text,
    html
  }
}

export async function sendContactOrganizerMail(
  mailer: Transporter,
  prefs: MailPreferences,
  payload: SanitizedContactPayload
): Promise<void> {
  const message = buildContactOrganizerMail(prefs, payload)
  try {
    await mailer.sendMail(message)
  } catch (err) {
    console.error(`Błąd przy wysyłaniu wiadomości kontaktowej do ${message.to}:`, err)
    throw err
  }
}

export async function sendContactConfirmationMail(
  mailer: Transporter,
  prefs: MailPreferences,
  payload: SanitizedContactPayload,
  locale: Locale
): Promise<void> {
  const message = buildContactConfirmationMail(prefs, payload, locale)
  try {
    await mailer.sendMail(message)
  } catch (err) {
    console.error(`Błąd przy wysyłaniu potwierdzenia kontaktowego do ${message.to}:`, err)
    throw err
  }
}
