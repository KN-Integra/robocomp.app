import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { DEFAULT_PALETTE, normalizePalette } from '@/helpers/palette'

import type { SitePalette } from '@/helpers/palette'

export default defineNuxtPlugin(() => {
  const paletteState = useState<SitePalette>('robocomp-palette', () => DEFAULT_PALETTE)

  if (!import.meta.dev) {
    return
  }

  const palettePath = resolve(process.cwd(), 'content/preferences/palette.json')

  let loadedPalette = DEFAULT_PALETTE
  try {
    const rawContent = readFileSync(palettePath, 'utf-8')
    try {
      const parsed: unknown = JSON.parse(rawContent)
      loadedPalette = normalizePalette(parsed, DEFAULT_PALETTE)
    } catch (parseError) {
      console.warn('Invalid JSON in content/preferences/palette.json, using default palette:', parseError)
    }
  } catch {
    loadedPalette = DEFAULT_PALETTE
  }

  paletteState.value = loadedPalette
})
