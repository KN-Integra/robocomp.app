/* eslint-env jest */

import {
  DEFAULT_PALETTE,
  FALLBACK_PALETTE,
  PALETTE_KEYS,
  buildPaletteCss,
  normalizePalette,
  parseHexToRgbTriplet
} from '../helpers/palette'

import type { SitePalette } from '../helpers/palette'

describe('palette', () => {
  it('loads default palette from palette.json', () => {
    expect(DEFAULT_PALETTE).toEqual({
      'blue': '#00ACDC',
      'red': '#EE3F36',
      'black': '#000000',
      'dark-1': '#121315',
      'dark-2': '#1C1D22',
      'dark-3': '#313236',
      'white': '#FFFFFF',
      'light-1': '#EDEDED',
      'light-2': '#D9D9D9'
    })
  })

  it('defines all expected palette keys in fallback palette', () => {
    expect(Object.keys(FALLBACK_PALETTE)).toEqual(PALETTE_KEYS)
  })

  it('parses 3-digit, 6-digit, and hashless hex strings to RGB triplets', () => {
    expect(parseHexToRgbTriplet('#00ACDC')).toBe('0 172 220')
    expect(parseHexToRgbTriplet('00acdc')).toBe('0 172 220')
    expect(parseHexToRgbTriplet('#f0a')).toBe('255 0 170')
    expect(parseHexToRgbTriplet('  0aF  ')).toBe('0 170 255')
  })

  it('returns null from parseHexToRgbTriplet for invalid inputs', () => {
    for (const invalid of ['', '#', '#12', '#12345', '#GGGGGG', 'rgb(0,0,0)', null, undefined, 123]) {
      expect(parseHexToRgbTriplet(invalid)).toBeNull()
    }
  })

  it('normalizes valid partial overrides and falls back for invalid fields or containers', () => {
    for (const invalidContainer of [null, undefined, 'invalid', 42]) {
      const normalized = normalizePalette(invalidContainer)
      expect(normalized).toEqual(FALLBACK_PALETTE)
      expect(normalized).not.toBe(FALLBACK_PALETTE)
    }

    const partial = normalizePalette({
      'blue': '12a',
      'dark-1': ' #010203 ',
      'red': 'not-a-color',
      'white': 999
    })

    expect(partial).toEqual({
      ...FALLBACK_PALETTE,
      'blue': '#1122AA',
      'dark-1': '#010203'
    })
  })

  it('builds CSS custom properties inside html:root', () => {
    const customPalette: SitePalette = {
      ...FALLBACK_PALETTE,
      blue: '#00ACDC',
      red: '#EE3F36'
    }

    const css = buildPaletteCss(customPalette)
    expect(css).toContain('html:root {')
    expect(css).toContain('--robocomp-blue: 0 172 220;')
    expect(css).toContain('--robocomp-red: 238 63 54;')
    expect(css).toContain('--robocomp-dark-1: 18 19 21;')
    expect(css).toContain('--robocomp-light-2: 217 217 217;')
  })
})
