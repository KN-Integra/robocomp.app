import { normalizeLocale } from '~/helpers/i18n'
import { validateContactForm } from '~/helpers/mailPreferences'
import { sendContactConfirmationMail, sendContactOrganizerMail } from '~/server/mail_structure/contactMail'
import { contactRateLimiter } from '~/server/utils/contactRateLimit'
import { getMailPreferences } from '~/server/utils/mailPreferences'
import { getMailTransporter } from '~/server/utils/mailer'

export interface ContactResponse {
  statusCode: number
  message: string
}

export default defineEventHandler(async (event): Promise<ContactResponse> => {
  const body = (await readBody(event)) as Record<string, unknown> | null | undefined

  if (body && typeof body === 'object' && typeof body.website === 'string' && body.website.trim().length > 0) {
    return {
      statusCode: 200,
      message: 'ok'
    }
  }

  const clientIp = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const limit = contactRateLimiter.check(clientIp)
  if (!limit.allowed) {
    setHeader(event, 'Retry-After', limit.retryAfterSeconds)
    throw createError({
      statusCode: 429,
      statusMessage: 'rate-limited'
    })
  }

  const validation = validateContactForm(body)
  if (!validation.valid) {
    throw createError({
      statusCode: 400,
      statusMessage: 'invalid-contact-data',
      data: {
        fields: validation.errors
      }
    })
  }

  const locale = normalizeLocale(body && typeof body === 'object' ? body.locale : null) ?? 'pl'
  const mailPreferences = getMailPreferences()
  const mailer = getMailTransporter()

  try {
    await sendContactOrganizerMail(mailer, mailPreferences, validation.sanitized)
    await sendContactConfirmationMail(mailer, mailPreferences, validation.sanitized, locale)

    return {
      statusCode: 200,
      message: 'ok'
    }
  } catch (error) {
    console.error('Contact form email error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'email-error'
    })
  }
})
