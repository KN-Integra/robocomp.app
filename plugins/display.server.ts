import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { DEFAULT_DISPLAY_PREFERENCES, normalizeDisplayPreferences } from '@/helpers/displayPreferences'

import type { DisplayPreferences } from '@/helpers/displayPreferences'

export default defineNuxtPlugin(() => {
  const displayState = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)

  if (!import.meta.dev) {
    return
  }

  const displayPath = resolve(process.cwd(), 'content/preferences/display.json')

  let loadedDisplay = DEFAULT_DISPLAY_PREFERENCES
  try {
    const rawContent = readFileSync(displayPath, 'utf-8')
    try {
      const parsed: unknown = JSON.parse(rawContent)
      loadedDisplay = normalizeDisplayPreferences(parsed, DEFAULT_DISPLAY_PREFERENCES)
    } catch (parseError) {
      console.warn('Invalid JSON in content/preferences/display.json, using default display preferences:', parseError)
    }
  } catch {
    loadedDisplay = DEFAULT_DISPLAY_PREFERENCES
  }

  displayState.value = loadedDisplay
})
