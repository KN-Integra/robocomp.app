import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

import { extractHeroPhotoUrlsFromPaths } from '~/helpers/heroPhotos'

const BUNDLED_HERO_PHOTO_PATHS = Object.keys(
  import.meta.glob('../content/content/photos/main/*.{webp,png,jpg,jpeg,avif,WEBP,PNG,JPG,JPEG,AVIF}')
)

const DEFAULT_HERO_PHOTOS = extractHeroPhotoUrlsFromPaths(BUNDLED_HERO_PHOTO_PATHS)

export default defineNuxtPlugin(() => {
  const heroPhotosState = useState<string[]>('robocomp-hero-photos', () => DEFAULT_HERO_PHOTOS)

  if (!import.meta.dev) {
    return
  }

  const photosDir = resolve(process.cwd(), 'content/content/photos/main')
  try {
    const entries = readdirSync(photosDir, { withFileTypes: true })
    const filenames = entries.filter((entry) => entry.isFile()).map((entry) => entry.name)
    const discovered = extractHeroPhotoUrlsFromPaths(filenames)
    if (discovered.length > 0) {
      heroPhotosState.value = discovered
    }
  } catch {
    heroPhotosState.value = DEFAULT_HERO_PHOTOS
  }
})
