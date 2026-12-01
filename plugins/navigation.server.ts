import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { DEFAULT_NAVIGATION, normalizeNavigation } from '@/helpers/navigation'

import type { NavigationPreferences } from '@/helpers/navigation'

export default defineNuxtPlugin(() => {
  const navigationState = useState<NavigationPreferences>('robocomp-navigation', () => DEFAULT_NAVIGATION)

  if (!import.meta.dev) {
    return
  }

  const navigationPath = resolve(process.cwd(), 'content/preferences/navigation.json')

  let loadedNavigation = DEFAULT_NAVIGATION
  try {
    const rawContent = readFileSync(navigationPath, 'utf-8')
    try {
      const parsed: unknown = JSON.parse(rawContent)
      loadedNavigation = normalizeNavigation(parsed, DEFAULT_NAVIGATION)
    } catch (parseError) {
      console.warn('Invalid JSON in content/preferences/navigation.json, using default navigation:', parseError)
    }
  } catch {
    loadedNavigation = DEFAULT_NAVIGATION
  }

  navigationState.value = loadedNavigation
})
