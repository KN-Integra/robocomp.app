import displayJson from '../content/preferences/display.json'

export interface HeroCursorHexPreferences {
  minRadius: number
  maxRadius: number
  animationDurationSeconds: number
}

export interface HeroPhotoShowcasePreferences {
  initialDelaySeconds: number
  visibleDurationSeconds: number
  closedDurationSeconds: number
  transitionDurationSeconds: number
}

export interface HexagonsDisplayPreferences {
  animationDurationSeconds: number
  togglesPerSecond: number
  heroCursor: HeroCursorHexPreferences
  heroPhotoShowcase: HeroPhotoShowcasePreferences
}

export interface OrganizersCarouselDisplayPreferences {
  scrollSpeedPxPerSecond: number
}

export interface DisplayPreferences {
  hexagons: HexagonsDisplayPreferences
  organizersCarousel: OrganizersCarouselDisplayPreferences
}

export const FALLBACK_DISPLAY_PREFERENCES: DisplayPreferences = {
  hexagons: {
    animationDurationSeconds: 1.8,
    togglesPerSecond: 5,
    heroCursor: {
      minRadius: 2,
      maxRadius: 4,
      animationDurationSeconds: 0.8
    },
    heroPhotoShowcase: {
      initialDelaySeconds: 1.2,
      visibleDurationSeconds: 6,
      closedDurationSeconds: 2,
      transitionDurationSeconds: 1.2
    }
  },
  organizersCarousel: {
    scrollSpeedPxPerSecond: 55
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeClampedNumber(value: unknown, fallbackValue: number, min: number, max: number): number {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.min(max, Math.max(min, value))
  }
  return fallbackValue
}

function normalizeClampedInteger(value: unknown, fallbackValue: number, min: number, max: number): number {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.min(max, Math.max(min, Math.round(value)))
  }
  return fallbackValue
}

function normalizeHeroCursorPreferences(
  rawHeroCursor: unknown,
  fallback: HeroCursorHexPreferences
): HeroCursorHexPreferences {
  const section = isRecord(rawHeroCursor) ? rawHeroCursor : undefined
  const minRadius = normalizeClampedInteger(section?.minRadius, fallback.minRadius, 0, 15)
  const maxRadius = Math.max(minRadius, normalizeClampedInteger(section?.maxRadius, fallback.maxRadius, 0, 20))
  const animationDurationSeconds = normalizeClampedNumber(
    section?.animationDurationSeconds,
    fallback.animationDurationSeconds,
    0,
    30
  )

  return {
    minRadius,
    maxRadius,
    animationDurationSeconds
  }
}

function normalizeHeroPhotoShowcasePreferences(
  rawShowcase: unknown,
  fallback: HeroPhotoShowcasePreferences
): HeroPhotoShowcasePreferences {
  const section = isRecord(rawShowcase) ? rawShowcase : undefined
  return {
    initialDelaySeconds: normalizeClampedNumber(section?.initialDelaySeconds, fallback.initialDelaySeconds, 0, 60),
    visibleDurationSeconds: normalizeClampedNumber(
      section?.visibleDurationSeconds,
      fallback.visibleDurationSeconds,
      0,
      120
    ),
    closedDurationSeconds: normalizeClampedNumber(
      section?.closedDurationSeconds,
      fallback.closedDurationSeconds,
      0,
      120
    ),
    transitionDurationSeconds: normalizeClampedNumber(
      section?.transitionDurationSeconds,
      fallback.transitionDurationSeconds,
      0,
      30
    )
  }
}

function normalizeOrganizersCarouselPreferences(
  rawSection: unknown,
  fallback: OrganizersCarouselDisplayPreferences
): OrganizersCarouselDisplayPreferences {
  const section = isRecord(rawSection) ? rawSection : undefined
  return {
    scrollSpeedPxPerSecond: normalizeClampedNumber(
      section?.scrollSpeedPxPerSecond,
      fallback.scrollSpeedPxPerSecond,
      0,
      500
    )
  }
}

function resolveFallbackPreferences(fallback: unknown): DisplayPreferences {
  const rawHexagons = isRecord(fallback) && isRecord(fallback.hexagons) ? fallback.hexagons : undefined
  const rawOrganizersCarousel =
    isRecord(fallback) && isRecord(fallback.organizersCarousel) ? fallback.organizersCarousel : undefined
  const baseHexagons = FALLBACK_DISPLAY_PREFERENCES.hexagons
  const baseOrganizersCarousel = FALLBACK_DISPLAY_PREFERENCES.organizersCarousel

  return {
    hexagons: {
      animationDurationSeconds: normalizeClampedNumber(
        rawHexagons?.animationDurationSeconds,
        baseHexagons.animationDurationSeconds,
        0,
        30
      ),
      togglesPerSecond: normalizeClampedNumber(rawHexagons?.togglesPerSecond, baseHexagons.togglesPerSecond, 0, 60),
      heroCursor: normalizeHeroCursorPreferences(rawHexagons?.heroCursor, baseHexagons.heroCursor),
      heroPhotoShowcase: normalizeHeroPhotoShowcasePreferences(
        rawHexagons?.heroPhotoShowcase,
        baseHexagons.heroPhotoShowcase
      )
    },
    organizersCarousel: normalizeOrganizersCarouselPreferences(rawOrganizersCarousel, baseOrganizersCarousel)
  }
}

export function normalizeDisplayPreferences(
  raw: unknown,
  fallback: DisplayPreferences = FALLBACK_DISPLAY_PREFERENCES
): DisplayPreferences {
  const safeFallback = resolveFallbackPreferences(fallback)

  if (!isRecord(raw)) {
    return {
      hexagons: {
        ...safeFallback.hexagons,
        heroCursor: { ...safeFallback.hexagons.heroCursor },
        heroPhotoShowcase: { ...safeFallback.hexagons.heroPhotoShowcase }
      },
      organizersCarousel: { ...safeFallback.organizersCarousel }
    }
  }

  const hexagonsSection = isRecord(raw.hexagons) ? raw.hexagons : undefined
  const rawDuration = hexagonsSection?.animationDurationSeconds ?? raw.animationDurationSeconds
  const rawTogglesPerSecond = hexagonsSection?.togglesPerSecond ?? raw.togglesPerSecond
  const rawHeroCursor = hexagonsSection?.heroCursor ?? raw.heroCursor
  const rawHeroPhotoShowcase = hexagonsSection?.heroPhotoShowcase ?? raw.heroPhotoShowcase

  return {
    hexagons: {
      animationDurationSeconds: normalizeClampedNumber(
        rawDuration,
        safeFallback.hexagons.animationDurationSeconds,
        0,
        30
      ),
      togglesPerSecond: normalizeClampedNumber(rawTogglesPerSecond, safeFallback.hexagons.togglesPerSecond, 0, 60),
      heroCursor: normalizeHeroCursorPreferences(rawHeroCursor, safeFallback.hexagons.heroCursor),
      heroPhotoShowcase: normalizeHeroPhotoShowcasePreferences(
        rawHeroPhotoShowcase,
        safeFallback.hexagons.heroPhotoShowcase
      )
    },
    organizersCarousel: normalizeOrganizersCarouselPreferences(raw.organizersCarousel, safeFallback.organizersCarousel)
  }
}

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = normalizeDisplayPreferences(
  displayJson,
  FALLBACK_DISPLAY_PREFERENCES
)

export function buildDisplayCss(preferences: DisplayPreferences): string {
  const safe = normalizeDisplayPreferences(preferences, FALLBACK_DISPLAY_PREFERENCES)

  return [
    'html:root {',
    `--robocomp-hex-duration: ${safe.hexagons.animationDurationSeconds}s;`,
    `--robocomp-hero-cursor-hex-duration: ${safe.hexagons.heroCursor.animationDurationSeconds}s;`,
    '}'
  ].join(' ')
}
