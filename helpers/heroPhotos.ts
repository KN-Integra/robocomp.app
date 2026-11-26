export const HERO_MAIN_PHOTOS_PUBLIC_PREFIX = '/photos/main/'

const SUPPORTED_HERO_PHOTO_RE = /\.(webp|png|jpe?g|avif)$/i

export function isSupportedHeroPhotoFilename(filename: string): boolean {
  const trimmed = filename.trim()
  if (!trimmed || trimmed.startsWith('.')) {
    return false
  }
  return SUPPORTED_HERO_PHOTO_RE.test(trimmed)
}

export function extractHeroPhotoUrlsFromPaths(paths: readonly string[]): string[] {
  const uniqueNames = new Set<string>()

  for (const rawPath of paths) {
    if (typeof rawPath !== 'string') {
      continue
    }
    const normalized = rawPath.replace(/\\/g, '/')
    const segments = normalized.split('/')
    const basename = segments[segments.length - 1] ?? ''
    if (!isSupportedHeroPhotoFilename(basename)) {
      continue
    }
    uniqueNames.add(basename)
  }

  return Array.from(uniqueNames)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
    .map((name) => `${HERO_MAIN_PHOTOS_PUBLIC_PREFIX}${encodeURIComponent(name)}`)
}
