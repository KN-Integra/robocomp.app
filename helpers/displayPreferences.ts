import displayJson from '../content/preferences/display.json'

export interface HexagonsDisplayPreferences {
  animationDurationSeconds: number
  togglesPerSecond: number
}

export interface DisplayPreferences {
  hexagons: HexagonsDisplayPreferences
}

export const FALLBACK_DISPLAY_PREFERENCES: DisplayPreferences = {
  hexagons: {
    animationDurationSeconds: 1.8,
    togglesPerSecond: 5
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

export function normalizeDisplayPreferences(
  raw: unknown,
  fallback: DisplayPreferences = FALLBACK_DISPLAY_PREFERENCES
): DisplayPreferences {
  if (!isRecord(raw)) {
    return {
      hexagons: { ...fallback.hexagons }
    }
  }

  const hexagonsSection = isRecord(raw.hexagons) ? raw.hexagons : undefined
  const rawDuration = hexagonsSection?.animationDurationSeconds ?? raw.animationDurationSeconds
  const rawTogglesPerSecond = hexagonsSection?.togglesPerSecond ?? raw.togglesPerSecond

  return {
    hexagons: {
      animationDurationSeconds: normalizeClampedNumber(rawDuration, fallback.hexagons.animationDurationSeconds, 0, 30),
      togglesPerSecond: normalizeClampedNumber(rawTogglesPerSecond, fallback.hexagons.togglesPerSecond, 0, 60)
    }
  }
}

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = normalizeDisplayPreferences(
  displayJson,
  FALLBACK_DISPLAY_PREFERENCES
)

export function buildDisplayCss(preferences: DisplayPreferences): string {
  return `html:root { --robocomp-hex-duration: ${preferences.hexagons.animationDurationSeconds}s; }`
}
