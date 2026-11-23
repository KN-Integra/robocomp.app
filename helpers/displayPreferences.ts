import displayJson from '../content/preferences/display.json'

export interface HeroCursorHexPreferences {
  minRadius: number
  maxRadius: number
  animationDurationSeconds: number
}

export interface HexagonsDisplayPreferences {
  animationDurationSeconds: number
  togglesPerSecond: number
  heroCursor: HeroCursorHexPreferences
}

export interface DisplayPreferences {
  hexagons: HexagonsDisplayPreferences
}

export const FALLBACK_DISPLAY_PREFERENCES: DisplayPreferences = {
  hexagons: {
    animationDurationSeconds: 1.8,
    togglesPerSecond: 5,
    heroCursor: {
      minRadius: 2,
      maxRadius: 4,
      animationDurationSeconds: 0.8
    }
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

export function normalizeDisplayPreferences(
  raw: unknown,
  fallback: DisplayPreferences = FALLBACK_DISPLAY_PREFERENCES
): DisplayPreferences {
  if (!isRecord(raw)) {
    return {
      hexagons: {
        ...fallback.hexagons,
        heroCursor: { ...fallback.hexagons.heroCursor }
      }
    }
  }

  const hexagonsSection = isRecord(raw.hexagons) ? raw.hexagons : undefined
  const rawDuration = hexagonsSection?.animationDurationSeconds ?? raw.animationDurationSeconds
  const rawTogglesPerSecond = hexagonsSection?.togglesPerSecond ?? raw.togglesPerSecond
  const rawHeroCursor = hexagonsSection?.heroCursor ?? raw.heroCursor

  return {
    hexagons: {
      animationDurationSeconds: normalizeClampedNumber(rawDuration, fallback.hexagons.animationDurationSeconds, 0, 30),
      togglesPerSecond: normalizeClampedNumber(rawTogglesPerSecond, fallback.hexagons.togglesPerSecond, 0, 60),
      heroCursor: normalizeHeroCursorPreferences(rawHeroCursor, fallback.hexagons.heroCursor)
    }
  }
}

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = normalizeDisplayPreferences(
  displayJson,
  FALLBACK_DISPLAY_PREFERENCES
)

export function buildDisplayCss(preferences: DisplayPreferences): string {
  return [
    'html:root {',
    `--robocomp-hex-duration: ${preferences.hexagons.animationDurationSeconds}s;`,
    `--robocomp-hero-cursor-hex-duration: ${preferences.hexagons.heroCursor.animationDurationSeconds}s;`,
    '}'
  ].join(' ')
}
