/* eslint-env jest */

import {
  DEFAULT_DISPLAY_PREFERENCES,
  FALLBACK_DISPLAY_PREFERENCES,
  buildDisplayCss,
  normalizeDisplayPreferences
} from '../helpers/displayPreferences'

import type { DisplayPreferences } from '../helpers/displayPreferences'

describe('displayPreferences', () => {
  it('loads default preferences including heroCursor, heroPhotoShowcase, and organizersCarousel from display.json', () => {
    expect(DEFAULT_DISPLAY_PREFERENCES).toEqual({
      hexagons: {
        animationDurationSeconds: 3,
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
    })
  })

  it('defines expected fallback display preferences', () => {
    expect(FALLBACK_DISPLAY_PREFERENCES).toEqual({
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
    })
  })

  it('returns cloned fallback preferences for non-object inputs', () => {
    for (const invalidInput of [null, undefined, 'invalid', 42, [1, 2]]) {
      const normalized = normalizeDisplayPreferences(invalidInput)
      expect(normalized).toEqual(FALLBACK_DISPLAY_PREFERENCES)
      expect(normalized).not.toBe(FALLBACK_DISPLAY_PREFERENCES)
      expect(normalized.hexagons.heroCursor).not.toBe(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroCursor)
      expect(normalized.hexagons.heroPhotoShowcase).not.toBe(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroPhotoShowcase)
      expect(normalized.organizersCarousel).not.toBe(FALLBACK_DISPLAY_PREFERENCES.organizersCarousel)
    }
  })

  it('preserves and clamps existing hexagons animationDurationSeconds and togglesPerSecond', () => {
    const normalized = normalizeDisplayPreferences({
      hexagons: {
        animationDurationSeconds: 45,
        togglesPerSecond: 90
      }
    })

    expect(normalized.hexagons.animationDurationSeconds).toBe(30)
    expect(normalized.hexagons.togglesPerSecond).toBe(60)
    expect(normalized.hexagons.heroCursor).toEqual(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroCursor)
    expect(normalized.hexagons.heroPhotoShowcase).toEqual(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroPhotoShowcase)

    const fallbackOnNegative = normalizeDisplayPreferences({
      hexagons: {
        animationDurationSeconds: -2,
        togglesPerSecond: -1
      }
    })

    expect(fallbackOnNegative.hexagons.animationDurationSeconds).toBe(
      FALLBACK_DISPLAY_PREFERENCES.hexagons.animationDurationSeconds
    )
    expect(fallbackOnNegative.hexagons.togglesPerSecond).toBe(FALLBACK_DISPLAY_PREFERENCES.hexagons.togglesPerSecond)
  })

  it('accepts valid heroCursor preferences within bounds', () => {
    const normalized = normalizeDisplayPreferences({
      hexagons: {
        animationDurationSeconds: 2.5,
        togglesPerSecond: 8,
        heroCursor: {
          minRadius: 3,
          maxRadius: 7,
          animationDurationSeconds: 1.25
        }
      }
    })

    expect(normalized.hexagons.heroCursor).toEqual({
      minRadius: 3,
      maxRadius: 7,
      animationDurationSeconds: 1.25
    })
  })

  it('falls back on invalid heroCursor container or field values', () => {
    const invalidSection = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: 'invalid'
      }
    })
    expect(invalidSection.hexagons.heroCursor).toEqual(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroCursor)

    const invalidFields = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: {
          minRadius: -1,
          maxRadius: Number.NaN,
          animationDurationSeconds: Number.POSITIVE_INFINITY
        }
      }
    })
    expect(invalidFields.hexagons.heroCursor).toEqual(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroCursor)
  })

  it('rounds and clamps heroCursor radii and enforces maxRadius >= minRadius', () => {
    const rounded = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: {
          minRadius: 2.6,
          maxRadius: 5.2,
          animationDurationSeconds: 0.5
        }
      }
    })
    expect(rounded.hexagons.heroCursor).toEqual({
      minRadius: 3,
      maxRadius: 5,
      animationDurationSeconds: 0.5
    })

    const upperClamped = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: {
          minRadius: 25,
          maxRadius: 99,
          animationDurationSeconds: 120
        }
      }
    })
    expect(upperClamped.hexagons.heroCursor).toEqual({
      minRadius: 15,
      maxRadius: 20,
      animationDurationSeconds: 30
    })

    const maxBelowMin = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: {
          minRadius: 10,
          maxRadius: 4,
          animationDurationSeconds: 0
        }
      }
    })
    expect(maxBelowMin.hexagons.heroCursor).toEqual({
      minRadius: 10,
      maxRadius: 10,
      animationDurationSeconds: 0
    })

    const maxMissingWithHighMin = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: {
          minRadius: 11
        }
      }
    })
    expect(maxMissingWithHighMin.hexagons.heroCursor.maxRadius).toBe(11)

    const zeros = normalizeDisplayPreferences({
      hexagons: {
        heroCursor: {
          minRadius: 0,
          maxRadius: 0,
          animationDurationSeconds: 0
        }
      }
    })
    expect(zeros.hexagons.heroCursor).toEqual({
      minRadius: 0,
      maxRadius: 0,
      animationDurationSeconds: 0
    })
  })

  it('normalizes, validates, and clamps heroPhotoShowcase preferences', () => {
    const valid = normalizeDisplayPreferences({
      hexagons: {
        heroPhotoShowcase: {
          initialDelaySeconds: 2.5,
          visibleDurationSeconds: 8,
          closedDurationSeconds: 3.5,
          transitionDurationSeconds: 1.5
        }
      }
    })
    expect(valid.hexagons.heroPhotoShowcase).toEqual({
      initialDelaySeconds: 2.5,
      visibleDurationSeconds: 8,
      closedDurationSeconds: 3.5,
      transitionDurationSeconds: 1.5
    })

    const invalidContainer = normalizeDisplayPreferences({
      hexagons: {
        heroPhotoShowcase: 'invalid'
      }
    })
    expect(invalidContainer.hexagons.heroPhotoShowcase).toEqual(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroPhotoShowcase)

    const clamped = normalizeDisplayPreferences({
      hexagons: {
        heroPhotoShowcase: {
          initialDelaySeconds: 99,
          visibleDurationSeconds: 500,
          closedDurationSeconds: 200,
          transitionDurationSeconds: 45
        }
      }
    })
    expect(clamped.hexagons.heroPhotoShowcase).toEqual({
      initialDelaySeconds: 60,
      visibleDurationSeconds: 120,
      closedDurationSeconds: 120,
      transitionDurationSeconds: 30
    })

    const invalidFields = normalizeDisplayPreferences({
      hexagons: {
        heroPhotoShowcase: {
          initialDelaySeconds: -1,
          visibleDurationSeconds: Number.NaN,
          closedDurationSeconds: Number.POSITIVE_INFINITY,
          transitionDurationSeconds: '1'
        }
      }
    })
    expect(invalidFields.hexagons.heroPhotoShowcase).toEqual(FALLBACK_DISPLAY_PREFERENCES.hexagons.heroPhotoShowcase)
  })

  it('normalizes, validates, and clamps organizersCarousel preferences', () => {
    const valid = normalizeDisplayPreferences({
      organizersCarousel: {
        scrollSpeedPxPerSecond: 80
      }
    })
    expect(valid.organizersCarousel).toEqual({
      scrollSpeedPxPerSecond: 80
    })

    const zero = normalizeDisplayPreferences({
      organizersCarousel: {
        scrollSpeedPxPerSecond: 0
      }
    })
    expect(zero.organizersCarousel.scrollSpeedPxPerSecond).toBe(0)

    const clamped = normalizeDisplayPreferences({
      organizersCarousel: {
        scrollSpeedPxPerSecond: 1200
      }
    })
    expect(clamped.organizersCarousel.scrollSpeedPxPerSecond).toBe(500)

    for (const invalidInput of [
      { organizersCarousel: 'invalid' },
      { organizersCarousel: { scrollSpeedPxPerSecond: -5 } },
      { organizersCarousel: { scrollSpeedPxPerSecond: Number.NaN } },
      { organizersCarousel: { scrollSpeedPxPerSecond: Number.POSITIVE_INFINITY } }
    ]) {
      expect(normalizeDisplayPreferences(invalidInput).organizersCarousel).toEqual(
        FALLBACK_DISPLAY_PREFERENCES.organizersCarousel
      )
    }
  })

  it('builds CSS containing both hex and hero-cursor hex animation durations', () => {
    const preferences: DisplayPreferences = {
      hexagons: {
        animationDurationSeconds: 3,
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

    const css = buildDisplayCss(preferences)
    expect(css).toContain('html:root {')
    expect(css).toContain('--robocomp-hex-duration: 3s;')
    expect(css).toContain('--robocomp-hero-cursor-hex-duration: 0.8s;')
  })

  it('safely handles legacy/partial preference objects and partial fallback objects', () => {
    const legacyPayload = {
      hexagons: {
        animationDurationSeconds: 3,
        togglesPerSecond: 5,
        heroCursor: {
          minRadius: 2,
          maxRadius: 4,
          animationDurationSeconds: 0.8
        }
      }
    } as unknown as DisplayPreferences

    const normalizedWithLegacyFallback = normalizeDisplayPreferences(legacyPayload, legacyPayload)
    expect(normalizedWithLegacyFallback.hexagons.heroPhotoShowcase).toEqual(
      FALLBACK_DISPLAY_PREFERENCES.hexagons.heroPhotoShowcase
    )
    expect(normalizedWithLegacyFallback.hexagons.heroPhotoShowcase.transitionDurationSeconds).toBe(1.2)
    expect(normalizedWithLegacyFallback.organizersCarousel).toEqual(FALLBACK_DISPLAY_PREFERENCES.organizersCarousel)

    const partialCss = buildDisplayCss({} as DisplayPreferences)
    expect(partialCss).toContain('--robocomp-hex-duration: 1.8s;')
    expect(partialCss).toContain('--robocomp-hero-cursor-hex-duration: 0.8s;')
  })
})
