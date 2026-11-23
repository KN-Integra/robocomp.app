import { detectPreferredLocale, formatLocalizedTemplate, normalizeLocale, pickLocalizedText } from '~/helpers/i18n'

import type { Locale, LocalizedValue } from '~/helpers/i18n'

const LOCALE_COOKIE_NAME = 'robocomp-lang'

function getBrowserLanguages(): readonly string[] | undefined {
  if (typeof navigator === 'undefined') {
    return undefined
  }

  if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
    return navigator.languages
  }

  return navigator.language ? [navigator.language] : undefined
}

export function useLocale() {
  const route = useRoute()
  const langCookie = useCookie<Locale | null>(LOCALE_COOKIE_NAME, {
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
    sameSite: 'lax',
    default: () => null
  })

  const locale = useState<Locale>('robocomp-locale', () => {
    const queryLocale = normalizeLocale(route.query.lang)
    if (queryLocale) {
      langCookie.value = queryLocale
      return queryLocale
    }

    const cookieLocale = normalizeLocale(langCookie.value)
    if (cookieLocale) {
      return cookieLocale
    }

    if (import.meta.server) {
      const headers = useRequestHeaders(['accept-language'])
      return detectPreferredLocale(headers['accept-language'])
    }

    return detectPreferredLocale(null, getBrowserLanguages())
  })

  const dateLocale = computed(() => (locale.value === 'en' ? 'en-GB' : 'pl-PL'))

  function setLocale(nextLocale: Locale): void {
    locale.value = nextLocale
    langCookie.value = nextLocale
  }

  function syncClientLocale(): void {
    const queryLocale = normalizeLocale(route.query.lang)
    if (queryLocale) {
      setLocale(queryLocale)
      return
    }

    const cookieLocale = normalizeLocale(langCookie.value)
    if (cookieLocale) {
      locale.value = cookieLocale
      return
    }

    locale.value = detectPreferredLocale(null, getBrowserLanguages())
  }

  function t(entry: LocalizedValue | string | null | undefined, params?: Record<string, string | number>): string {
    const resolved = pickLocalizedText(entry, locale.value)
    return formatLocalizedTemplate(resolved, params)
  }

  function tr(values: LocalizedValue, params?: Record<string, string | number>): string {
    return t(values, params)
  }

  return {
    locale,
    dateLocale,
    setLocale,
    syncClientLocale,
    t,
    tr
  }
}
