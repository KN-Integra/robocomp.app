/* eslint-env jest */

import {
  HERO_MAIN_PHOTOS_PUBLIC_PREFIX,
  extractHeroPhotoUrlsFromPaths,
  isSupportedHeroPhotoFilename
} from '~/helpers/heroPhotos'

describe('heroPhotos helper', () => {
  it('validates supported photo filenames and rejects hidden or non-image files', () => {
    expect(isSupportedHeroPhotoFilename('main_photo_1.webp')).toBe(true)
    expect(isSupportedHeroPhotoFilename('Photo.JPG')).toBe(true)
    expect(isSupportedHeroPhotoFilename('frame.avif')).toBe(true)
    expect(isSupportedHeroPhotoFilename('.DS_Store')).toBe(false)
    expect(isSupportedHeroPhotoFilename('.hidden.webp')).toBe(false)
    expect(isSupportedHeroPhotoFilename('readme.md')).toBe(false)
    expect(isSupportedHeroPhotoFilename('')).toBe(false)
  })

  it('extracts, deduplicates, natural-numeric sorts, and URL-encodes photo URLs', () => {
    const result = extractHeroPhotoUrlsFromPaths([
      '../content/content/photos/main/main_photo_10.webp',
      '../content/content/photos/main/main_photo_2.webp',
      '../content/content/photos/main/main_photo_1.webp',
      '../content/content/photos/main/main_photo_2.webp',
      '../content/content/photos/main/.gitkeep',
      '../content/content/photos/main/notes.txt',
      'D:\\photos\\photo 3.png'
    ])

    expect(result).toEqual([
      `${HERO_MAIN_PHOTOS_PUBLIC_PREFIX}main_photo_1.webp`,
      `${HERO_MAIN_PHOTOS_PUBLIC_PREFIX}main_photo_2.webp`,
      `${HERO_MAIN_PHOTOS_PUBLIC_PREFIX}main_photo_10.webp`,
      `${HERO_MAIN_PHOTOS_PUBLIC_PREFIX}photo%203.png`
    ])
  })
})
