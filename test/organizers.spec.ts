/* eslint-env jest */

import {
  ORGANIZER_PHOTO_PUBLIC_PREFIX,
  computeMarqueeLayout,
  isValidOrganizerPhotoFilename,
  normalizeOrganizersData,
  resolveOrganizerPhotoUrl
} from '../helpers/organizers'

describe('organizers helpers', () => {
  it('validates safe organizer photo filenames and rejects path traversal', () => {
    expect(isValidOrganizerPhotoFilename('jan_szot_technika.webp')).toBe(true)
    expect(isValidOrganizerPhotoFilename('  mateusz-karpiak_2.PNG  ')).toBe(true)

    for (const invalid of [null, undefined, '', '   ', '../secret.webp', 'a/b.webp', 'a\\b.webp', 'config.json']) {
      expect(isValidOrganizerPhotoFilename(invalid)).toBe(false)
    }
  })

  it('normalizes wrapped and flat organizer entries while preserving exact JSON order', () => {
    const raw = [
      {
        organizator: {
          name: 'Mateusz Karpiak',
          title_pl: 'Koordynator główny',
          title_en: 'Head Coordinator',
          contact: null,
          photo: 'mateusz_karpiak_koordynator_glowny.webp'
        }
      },
      {
        organizator: {
          name: '  ',
          title_pl: 'Ignored',
          title_en: 'Ignored',
          contact: null,
          photo: 'ignored.webp'
        }
      },
      {
        name: 'Szymon Bałys',
        title_pl: 'Kontakt',
        title_en: 'Contact',
        contact: 'szymon@example.com',
        photo: '../bad.webp'
      },
      {
        organizator: {
          name: 'Jan Szot',
          title_pl: 'Technika',
          title_en: 'Technical',
          contact: null,
          photo: null
        }
      }
    ]

    expect(normalizeOrganizersData(raw)).toEqual([
      {
        id: 'organizer-0-Mateusz Karpiak',
        name: 'Mateusz Karpiak',
        titlePl: 'Koordynator główny',
        titleEn: 'Head Coordinator',
        contact: null,
        photoFilename: 'mateusz_karpiak_koordynator_glowny.webp'
      },
      {
        id: 'organizer-2-Szymon Bałys',
        name: 'Szymon Bałys',
        titlePl: 'Kontakt',
        titleEn: 'Contact',
        contact: 'szymon@example.com',
        photoFilename: null
      },
      {
        id: 'organizer-3-Jan Szot',
        name: 'Jan Szot',
        titlePl: 'Technika',
        titleEn: 'Technical',
        contact: null,
        photoFilename: null
      }
    ])
  })

  it('resolves public organizer photo URLs and returns null for missing or invalid filenames', () => {
    expect(resolveOrganizerPhotoUrl('jan_szot_technika.webp')).toBe(
      `${ORGANIZER_PHOTO_PUBLIC_PREFIX}jan_szot_technika.webp`
    )
    expect(resolveOrganizerPhotoUrl('  mateusz_karpiak_koordynator_glowny.webp  ')).toBe(
      `${ORGANIZER_PHOTO_PUBLIC_PREFIX}mateusz_karpiak_koordynator_glowny.webp`
    )
    expect(resolveOrganizerPhotoUrl('../secret.webp')).toBeNull()
    expect(resolveOrganizerPhotoUrl('config.json')).toBeNull()
    expect(resolveOrganizerPhotoUrl(null)).toBeNull()
  })

  it('computes seamless marquee repeats and duration from viewport and speed', () => {
    const layout = computeMarqueeLayout(4, 1920, 250, 24, 55)
    const oneSequence = 4 * (250 + 24)
    expect(layout).toEqual({
      groupRepeats: 2,
      groupWidthPx: oneSequence * 2,
      durationSeconds: (oneSequence * 2) / 55,
      isAnimated: true
    })

    expect(computeMarqueeLayout(4, 1920, 250, 24, 0)).toEqual({
      groupRepeats: 1,
      groupWidthPx: oneSequence,
      durationSeconds: 0,
      isAnimated: false
    })

    expect(computeMarqueeLayout(0, 1920, 250, 24, 55)).toEqual({
      groupRepeats: 0,
      groupWidthPx: 0,
      durationSeconds: 0,
      isAnimated: false
    })
  })
})
