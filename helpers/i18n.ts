export type Locale = 'pl' | 'en'

export interface LocalizedValue {
  pl?: string | null
  en?: string | null
}

/**
 * Normalizes an arbitrary locale input into a supported Locale ('pl' | 'en') or null.
 *
 * @param {unknown} input Raw locale candidate (e.g. query parameter or cookie value)
 * @returns {Locale | null} Normalized locale or null if unsupported
 */
export function normalizeLocale(input: unknown): Locale | null {
  if (typeof input !== 'string') {
    return null
  }

  const normalized = input.trim().toLowerCase()

  if (normalized === 'pl' || normalized.startsWith('pl-')) {
    return 'pl'
  }

  if (normalized === 'en' || normalized.startsWith('en-')) {
    return 'en'
  }

  return null
}

function mapLanguageTagToLocale(tag: string): Locale {
  const normalized = tag.trim().toLowerCase()
  return normalized === 'pl' || normalized.startsWith('pl-') ? 'pl' : 'en'
}

/**
 * Detects the preferred locale from browser/request language hints.
 * Returns 'pl' for Polish browser preferences, 'en' for all other explicit non-Polish preferences,
 * and defaults to 'pl' when no language hints are available.
 *
 * @param {string | null | undefined} acceptLanguageHeader HTTP Accept-Language header
 * @param {readonly string[] | undefined} navigatorLanguages Browser navigator.languages array
 * @returns {Locale} Detected initial locale
 */
export function detectPreferredLocale(
  acceptLanguageHeader?: string | null,
  navigatorLanguages?: readonly string[]
): Locale {
  if (navigatorLanguages && navigatorLanguages.length > 0) {
    const firstValid = navigatorLanguages.find((lang) => typeof lang === 'string' && lang.trim().length > 0)
    if (firstValid) {
      return mapLanguageTagToLocale(firstValid)
    }
  }

  if (typeof acceptLanguageHeader === 'string' && acceptLanguageHeader.trim().length > 0) {
    const parsed = acceptLanguageHeader
      .split(',')
      .map((entry, index) => {
        const [rawTag, ...params] = entry.split(';')
        const tag = rawTag?.trim() || ''
        let quality = 1

        for (const param of params) {
          const trimmed = param.trim().toLowerCase()
          if (trimmed.startsWith('q=')) {
            const parsedQuality = Number(trimmed.slice(2))
            quality = Number.isFinite(parsedQuality) ? parsedQuality : 0
          }
        }

        return { tag, quality, index }
      })
      .filter((item) => item.tag.length > 0 && item.tag !== '*' && item.quality > 0)
      .sort((a, b) => (b.quality !== a.quality ? b.quality - a.quality : a.index - b.index))

    if (parsed.length > 0) {
      return mapLanguageTagToLocale(parsed[0].tag)
    }
  }

  return 'pl'
}

/**
 * Picks localized text for the target locale with bidirectional fallback to the secondary language.
 *
 * @param {LocalizedValue | string | null | undefined} values Localized dictionary or plain string
 * @param {Locale} locale Active locale
 * @returns {string} Resolved string or empty string if neither language is provided
 */
export function pickLocalizedText(values: LocalizedValue | string | null | undefined, locale: Locale): string {
  if (typeof values === 'string') {
    return values
  }

  if (!values) {
    return ''
  }

  const primary = locale === 'en' ? values.en : values.pl
  const secondary = locale === 'en' ? values.pl : values.en

  if (typeof primary === 'string' && primary.length > 0) {
    return primary
  }

  if (typeof secondary === 'string' && secondary.length > 0) {
    return secondary
  }

  return ''
}

/**
 * Replaces `{key}` placeholders in a localized template string.
 *
 * @param {string} template Template containing `{key}` tokens
 * @param {Record<string, string | number>} params Replacement values
 * @returns {string} Formatted string
 */
export function formatLocalizedTemplate(template: string, params?: Record<string, string | number>): string {
  if (!params) {
    return template
  }

  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      return String(params[key])
    }
    return match
  })
}
