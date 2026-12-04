export const SNIPPETS_DIR_NAME = '_snippets'
export const SNIPPETS_BASE_PATH = `/${SNIPPETS_DIR_NAME}`
export const MAX_SNIPPET_DEPTH = 5

const SNIPPET_SEGMENT_RE = /^[a-z0-9][a-z0-9_-]*$/i
const ARCHIVE_ROUTE_RE = /^\/archive\/(20\d{2})(?:\/|$)/
const SNIPPETS_PATH_RE = /\/_snippets(\/|$)/

export interface SitemapDocLike {
  _path?: string
  _partial?: boolean
  _draft?: boolean
}

/**
 * Validates and normalizes a snippet identifier (rejecting path traversal, backslashes,
 * empty segments, special characters, and `_`-prefixed segment names).
 *
 * @param {unknown} name Raw snippet name prop
 * @returns {string | null} Normalized relative snippet path or null when invalid
 */
export function normalizeSnippetName(name: unknown): string | null {
  if (typeof name !== 'string') {
    return null
  }

  const trimmed = name.trim()
  if (!trimmed || trimmed.includes('\\')) {
    return null
  }

  const withoutSlashes = trimmed.replace(/^\/+|\/+$/g, '')
  const withoutExtension = withoutSlashes.replace(/\.md$/i, '')
  if (!withoutExtension) {
    return null
  }

  const segments = withoutExtension.split('/')
  if (segments.some((segment) => !SNIPPET_SEGMENT_RE.test(segment))) {
    return null
  }

  return segments.map((segment) => segment.toLowerCase()).join('/')
}

/**
 * Resolves ordered `@nuxt/content` candidate `_path` values for a snippet name,
 * prioritizing an edition-specific archive snippet when inside `/archive/<year>`.
 *
 * @param {unknown} name Raw snippet name prop
 * @param {string} [routePath] Current route path
 * @returns {string[]} Ordered list of candidate `_path` values, or empty if invalid
 */
export function resolveSnippetPaths(name: unknown, routePath?: string): string[] {
  const normalized = normalizeSnippetName(name)
  if (!normalized) {
    return []
  }

  const archiveMatch = typeof routePath === 'string' ? routePath.match(ARCHIVE_ROUTE_RE) : null
  if (archiveMatch) {
    return [`/archive/${archiveMatch[1]}/${SNIPPETS_DIR_NAME}/${normalized}`, `${SNIPPETS_BASE_PATH}/${normalized}`]
  }

  return [`${SNIPPETS_BASE_PATH}/${normalized}`]
}

/**
 * Checks whether a `@nuxt/content` document must be excluded from sitemap outputs.
 *
 * @param {SitemapDocLike | null | undefined} doc Content document metadata
 * @returns {boolean} True when document should be omitted from sitemaps
 */
export function isExcludedFromSitemap(doc: SitemapDocLike | null | undefined): boolean {
  if (!doc || !doc._path) {
    return true
  }

  if (doc._partial === true || doc._draft === true) {
    return true
  }

  if (doc._path === '/main_page' || doc._path === '/footer') {
    return true
  }

  return SNIPPETS_PATH_RE.test(doc._path)
}
