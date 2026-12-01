import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { DEFAULT_MAIL_PREFERENCES, normalizeMailPreferences } from '~/helpers/mailPreferences'

import type { MailPreferences } from '~/helpers/mailPreferences'

/**
 * Loads mail preferences, reading directly from content/preferences/mail.json in development
 * so content edits take effect without restarting the server.
 *
 * @returns {MailPreferences} Normalized mail preferences
 */
export function getMailPreferences(): MailPreferences {
  if (!import.meta.dev) {
    return DEFAULT_MAIL_PREFERENCES
  }

  const mailPath = resolve(process.cwd(), 'content/preferences/mail.json')
  try {
    const rawContent = readFileSync(mailPath, 'utf-8')
    try {
      const parsed: unknown = JSON.parse(rawContent)
      return normalizeMailPreferences(parsed, DEFAULT_MAIL_PREFERENCES)
    } catch (parseError) {
      console.warn('Invalid JSON in content/preferences/mail.json, using default mail preferences:', parseError)
      return DEFAULT_MAIL_PREFERENCES
    }
  } catch {
    return DEFAULT_MAIL_PREFERENCES
  }
}
