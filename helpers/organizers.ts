export const ORGANIZER_PHOTO_PUBLIC_PREFIX = '/organizers-media/'
export const ORGANIZER_CARD_WIDTH_MOBILE_PX = 220
export const ORGANIZER_CARD_WIDTH_DESKTOP_PX = 250
export const ORGANIZER_CARD_GAP_PX = 24
export const ORGANIZER_PHOTO_FILENAME_RE = /^[a-z0-9._-]+\.(webp|png|jpe?g|avif)$/i

export interface OrganizerRecord {
  id: string
  name: string
  titlePl: string
  titleEn: string
  contact: string | null
  photoFilename: string | null
}

export interface ResolvedOrganizerRecord extends OrganizerRecord {
  photoUrl: string | null
}

export interface MarqueeLayout {
  groupRepeats: number
  groupWidthPx: number
  durationSeconds: number
  isAnimated: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeNonEmptyString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Validates that a value is a safe organizer photo filename without path segments.
 *
 * @param {unknown} value Raw photo filename candidate
 * @returns {boolean} True when valid and safe
 */
export function isValidOrganizerPhotoFilename(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false
  }

  const trimmed = value.trim()
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    return false
  }

  return ORGANIZER_PHOTO_FILENAME_RE.test(trimmed)
}

/**
 * Normalizes raw JSON data from `organizators.json` into ordered organizer records.
 *
 * @param {unknown} raw Parsed JSON payload
 * @returns {OrganizerRecord[]} Ordered organizer list
 */
export function normalizeOrganizersData(raw: unknown): OrganizerRecord[] {
  const sourceList = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw.body) ? raw.body : []
  const records: OrganizerRecord[] = []

  sourceList.forEach((entry, index) => {
    if (!isRecord(entry)) {
      return
    }

    const item = isRecord(entry.organizator) ? entry.organizator : entry
    const name = normalizeNonEmptyString(item.name)
    if (!name) {
      return
    }

    const titlePl = normalizeNonEmptyString(item.title_pl)
    const titleEn = normalizeNonEmptyString(item.title_en)
    const contactRaw = normalizeNonEmptyString(item.contact)
    const photoCandidate = typeof item.photo === 'string' ? item.photo.trim() : null
    const photoFilename = isValidOrganizerPhotoFilename(photoCandidate) ? photoCandidate : null

    records.push({
      id: `organizer-${index}-${name}`,
      name,
      titlePl,
      titleEn,
      contact: contactRaw || null,
      photoFilename
    })
  })

  return records
}

/**
 * Resolves the public URL for an organizer photo served from `/organizers-media/`.
 *
 * @param {string | null} filename Photo filename from JSON
 * @returns {string | null} Resolved URL or null when unavailable
 */
export function resolveOrganizerPhotoUrl(filename: string | null): string | null {
  if (!isValidOrganizerPhotoFilename(filename)) {
    return null
  }

  return `${ORGANIZER_PHOTO_PUBLIC_PREFIX}${encodeURIComponent(filename.trim())}`
}

/**
 * Computes marquee repeat count, track group width, and animation duration
 * so the infinite loop has zero visual gaps at any viewport width.
 *
 * @param {number} itemCount Number of organizers in a single sequence
 * @param {number} viewportWidth Current viewport width in px
 * @param {number} cardWidth Card width in px
 * @param {number} gap Gap between cards in px
 * @param {number} speedPxPerSecond Scroll speed in px/s
 * @returns {MarqueeLayout} Computed marquee layout metrics
 */
export function computeMarqueeLayout(
  itemCount: number,
  viewportWidth: number,
  cardWidth: number,
  gap: number,
  speedPxPerSecond: number
): MarqueeLayout {
  if (itemCount <= 0) {
    return {
      groupRepeats: 0,
      groupWidthPx: 0,
      durationSeconds: 0,
      isAnimated: false
    }
  }

  const stride = Math.max(1, cardWidth + gap)
  const oneSequenceWidth = itemCount * stride

  if (!Number.isFinite(speedPxPerSecond) || speedPxPerSecond <= 0) {
    return {
      groupRepeats: 1,
      groupWidthPx: oneSequenceWidth,
      durationSeconds: 0,
      isAnimated: false
    }
  }

  const safeViewport = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 1920
  const groupRepeats = Math.max(1, Math.ceil(safeViewport / oneSequenceWidth))
  const groupWidthPx = groupRepeats * oneSequenceWidth
  const durationSeconds = groupWidthPx / speedPxPerSecond

  return {
    groupRepeats,
    groupWidthPx,
    durationSeconds,
    isAnimated: true
  }
}
