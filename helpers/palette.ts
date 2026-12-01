import paletteJson from '../content/preferences/palette.json'

export type PaletteKey = 'blue' | 'red' | 'black' | 'dark-1' | 'dark-2' | 'dark-3' | 'white' | 'light-1' | 'light-2'

export type SitePalette = Record<PaletteKey, string>

export const PALETTE_KEYS: PaletteKey[] = [
  'blue',
  'red',
  'black',
  'dark-1',
  'dark-2',
  'dark-3',
  'white',
  'light-1',
  'light-2'
]

export const FALLBACK_PALETTE: SitePalette = {
  'blue': '#00ACDC',
  'red': '#EE3F36',
  'black': '#000000',
  'dark-1': '#121315',
  'dark-2': '#1C1D22',
  'dark-3': '#313236',
  'white': '#FFFFFF',
  'light-1': '#EDEDED',
  'light-2': '#D9D9D9'
}

function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  const hex = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    const expanded = hex
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase()
    return `#${expanded}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    return `#${hex.toUpperCase()}`
  }
  return null
}

export function parseHexToRgbTriplet(value: unknown): string | null {
  const normalized = normalizeHexColor(value)
  if (!normalized) {
    return null
  }
  const hex = normalized.slice(1)
  const r = Number.parseInt(hex.slice(0, 2), 16)
  const g = Number.parseInt(hex.slice(2, 4), 16)
  const b = Number.parseInt(hex.slice(4, 6), 16)
  return `${r} ${g} ${b}`
}

export function normalizePalette(raw: unknown, fallback: SitePalette = FALLBACK_PALETTE): SitePalette {
  const record = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  const result = { ...fallback }

  for (const key of PALETTE_KEYS) {
    const normalized = normalizeHexColor(record[key])
    if (normalized) {
      result[key] = normalized
    }
  }

  return result
}

export const DEFAULT_PALETTE: SitePalette = normalizePalette(paletteJson, FALLBACK_PALETTE)

export function buildPaletteCss(palette: SitePalette): string {
  const declarations = PALETTE_KEYS.map((key) => {
    const triplet = parseHexToRgbTriplet(palette[key]) ?? parseHexToRgbTriplet(FALLBACK_PALETTE[key])
    return `--robocomp-${key}: ${triplet};`
  }).join(' ')

  return `html:root { ${declarations} }`
}
