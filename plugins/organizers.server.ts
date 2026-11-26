import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { normalizeOrganizersData } from '~/helpers/organizers'

import organizersJson from '../content/content/_snippets/organizators/organizators.json'

import type { OrganizerRecord } from '~/helpers/organizers'

const DEFAULT_ORGANIZERS = normalizeOrganizersData(organizersJson)

export default defineNuxtPlugin(() => {
  const organizersState = useState<OrganizerRecord[]>('robocomp-organizers', () => DEFAULT_ORGANIZERS)

  if (!import.meta.dev) {
    return
  }

  const organizersPath = resolve(process.cwd(), 'content/content/_snippets/organizators/organizators.json')

  let loadedOrganizers = DEFAULT_ORGANIZERS
  try {
    const rawContent = readFileSync(organizersPath, 'utf-8')
    try {
      const parsed: unknown = JSON.parse(rawContent)
      loadedOrganizers = normalizeOrganizersData(parsed)
    } catch (parseError) {
      console.warn(
        'Invalid JSON in content/content/_snippets/organizators/organizators.json, using bundled organizers:',
        parseError
      )
    }
  } catch {
    loadedOrganizers = DEFAULT_ORGANIZERS
  }

  organizersState.value = loadedOrganizers
})
