import navigationJson from '../content/preferences/navigation.json'

import type { LocalizedValue } from './i18n'

export interface NavigationItem {
  path: string
  label: LocalizedValue
  external: boolean
}

export interface NavigationPreferences {
  header: NavigationItem[]
  footer: NavigationItem[]
}

export const FALLBACK_NAVIGATION: NavigationPreferences = {
  header: [
    { path: '/blog/about', label: { pl: 'O\u00A0Nas', en: 'About\u00A0Us' }, external: false },
    { path: '/blog/agenda', label: { pl: 'Harmonogram', en: 'Schedule' }, external: false },
    { path: '/blog/partners', label: { pl: 'Partnerzy', en: 'Partners' }, external: false },
    { path: '/blog/contact', label: { pl: 'Kontakt', en: 'Contact' }, external: false },
    { path: '/blog/regulations', label: { pl: 'Regulaminy', en: 'Regulations' }, external: false },
    { path: '/registration', label: { pl: 'Rejestracja', en: 'Registration' }, external: false }
  ],
  footer: [
    { path: '/blog/about', label: { pl: 'O nas', en: 'About us' }, external: false },
    { path: '/blog/regulations', label: { pl: 'Regulamin', en: 'Regulations' }, external: false },
    { path: '/blog/contact', label: { pl: 'Kontakt', en: 'Contact' }, external: false },
    { path: '/xillith', label: { pl: 'Panel admina', en: 'Admin panel' }, external: false }
  ]
}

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

function cloneNavigationItems(items: NavigationItem[]): NavigationItem[] {
  return items.map((item) => ({
    path: item.path,
    label: { ...item.label },
    external: item.external
  }))
}

/**
 * Validates and normalizes a navigation path or external HTTP(S) URL.
 * Rejects control characters, backslashes, protocol-relative `//` URLs, and non-HTTP schemes.
 *
 * @param {unknown} rawPath Raw path or URL candidate
 * @returns {{ path: string; isHttpUrl: boolean } | null} Normalized path descriptor or null
 */
export function normalizeNavigationPath(rawPath: unknown): { path: string; isHttpUrl: boolean } | null {
  if (typeof rawPath !== 'string') {
    return null
  }

  const trimmed = rawPath.trim()
  if (!trimmed || hasControlCharacter(trimmed) || trimmed.includes('\\')) {
    return null
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return null
    }
    return { path: trimmed, isHttpUrl: false }
  }

  const lower = trimmed.toLowerCase()
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return { path: trimmed, isHttpUrl: true }
      }
    } catch {
      return null
    }
  }

  return null
}

/**
 * Normalizes a navigation item label (plain string or `{ pl, en }` object).
 *
 * @param {unknown} rawLabel Raw label candidate
 * @returns {LocalizedValue | null} Normalized localized label or null when empty/invalid
 */
export function normalizeNavigationLabel(rawLabel: unknown): LocalizedValue | null {
  if (typeof rawLabel === 'string') {
    const trimmed = rawLabel.trim()
    return trimmed.length > 0 ? { pl: trimmed, en: trimmed } : null
  }

  if (!isRecord(rawLabel)) {
    return null
  }

  const pl = typeof rawLabel.pl === 'string' && rawLabel.pl.trim().length > 0 ? rawLabel.pl.trim() : undefined
  const en = typeof rawLabel.en === 'string' && rawLabel.en.trim().length > 0 ? rawLabel.en.trim() : undefined

  if (!pl && !en) {
    return null
  }

  return {
    ...(pl !== undefined ? { pl } : {}),
    ...(en !== undefined ? { en } : {})
  }
}

/**
 * Normalizes a single navigation list (`header` or `footer`).
 * Preserves an explicit empty array, while falling back if the section is invalid
 * or every entry in a non-empty array is invalid.
 *
 * @param {unknown} rawSection Raw array candidate
 * @param {NavigationItem[]} fallbackItems Fallback items for this section
 * @returns {NavigationItem[]} Normalized navigation items
 */
export function normalizeNavigationSection(rawSection: unknown, fallbackItems: NavigationItem[]): NavigationItem[] {
  if (!Array.isArray(rawSection)) {
    return cloneNavigationItems(fallbackItems)
  }

  if (rawSection.length === 0) {
    return []
  }

  const normalized: NavigationItem[] = []
  for (const entry of rawSection) {
    if (!isRecord(entry)) {
      continue
    }

    const pathInfo = normalizeNavigationPath(entry.path)
    const label = normalizeNavigationLabel(entry.label)
    if (!pathInfo || !label) {
      continue
    }

    normalized.push({
      path: pathInfo.path,
      label,
      external: pathInfo.isHttpUrl || entry.external === true
    })
  }

  if (normalized.length === 0) {
    return cloneNavigationItems(fallbackItems)
  }

  return normalized
}

/**
 * Normalizes full navigation preferences (`header` and `footer`) against a fallback configuration.
 *
 * @param {unknown} raw Raw navigation JSON object
 * @param {NavigationPreferences} [fallback] Fallback navigation preferences
 * @returns {NavigationPreferences} Normalized navigation preferences
 */
export function normalizeNavigation(
  raw: unknown,
  fallback: NavigationPreferences = FALLBACK_NAVIGATION
): NavigationPreferences {
  if (!isRecord(raw)) {
    return {
      header: cloneNavigationItems(fallback.header),
      footer: cloneNavigationItems(fallback.footer)
    }
  }

  return {
    header: normalizeNavigationSection(raw.header, fallback.header),
    footer: normalizeNavigationSection(raw.footer, fallback.footer)
  }
}

export const DEFAULT_NAVIGATION: NavigationPreferences = normalizeNavigation(navigationJson, FALLBACK_NAVIGATION)

/**
 * Determines whether a navigation link matches the current route path.
 *
 * @param {string} itemPath Navigation item path or URL
 * @param {string} currentRoutePath Current active route path
 * @returns {boolean} True when the navigation item should be highlighted as active
 */
export function isNavigationPathActive(itemPath: string, currentRoutePath: string): boolean {
  if (!itemPath.startsWith('/') || itemPath.startsWith('//')) {
    return false
  }

  const withoutQueryOrHash = itemPath.split(/[?#]/)[0] || ''
  const cleanPath = withoutQueryOrHash.length > 1 ? withoutQueryOrHash.replace(/\/+$/, '') : withoutQueryOrHash

  if (!cleanPath) {
    return false
  }

  if (cleanPath === '/') {
    return currentRoutePath === '/'
  }

  return currentRoutePath === cleanPath || currentRoutePath.startsWith(`${cleanPath}/`)
}
