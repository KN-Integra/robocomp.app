import { pickLocalizedText } from '~/helpers/i18n'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { Locale } from '~/helpers/i18n'

interface ContentMetaEntry {
  hid?: string
  key?: string
  name?: string
  property?: string
  content?: string
  [key: string]: unknown
}

interface ContentI18nEntry {
  title?: string
  description?: string
}

interface ContentDocumentLike {
  title?: string
  description?: string
  i18n?: Partial<Record<Locale, ContentI18nEntry>>
  head?: {
    title?: string
    description?: string
    meta?: ContentMetaEntry[]
  }
}

/**
 * Resolves document head metadata (title, description, OpenGraph/Twitter tags, and frontmatter meta)
 * reactively based on the active locale, with bidirectional PL <-> EN fallback.
 */
export function useLocalizedContentHead(fallbackTitle?: () => string): void {
  const route = useRoute()
  useContent()
  const pages = useState<Record<string, ContentDocumentLike | undefined>>('dd-pages')
  const { locale, t } = useLocale()

  useHead(() => {
    const rawPath = route.path || '/'
    const normalizedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath
    const doc = pages.value?.[normalizedPath]
    const activeLocale = locale.value

    if (!doc) {
      if (fallbackTitle) {
        return { title: fallbackTitle() }
      }
      return {}
    }

    const localizedTitle = pickLocalizedText(
      {
        pl: doc.i18n?.pl?.title,
        en: doc.i18n?.en?.title
      },
      activeLocale
    )
    const resolvedTitle =
      localizedTitle || doc.head?.title || doc.title || fallbackTitle?.() || t(UI_TRANSLATIONS.meta.homeTitle)

    const existingHeadMeta = Array.isArray(doc.head?.meta) ? doc.head.meta : []
    const frontmatterDescriptionMeta = existingHeadMeta.find((entry) => entry.name === 'description')?.content

    const localizedDescription = pickLocalizedText(
      {
        pl: doc.i18n?.pl?.description,
        en: doc.i18n?.en?.description
      },
      activeLocale
    )
    const resolvedDescription =
      localizedDescription || doc.head?.description || doc.description || frontmatterDescriptionMeta

    const passthroughMeta = existingHeadMeta
      .filter(
        (entry) => entry.name !== 'description' && entry.property !== 'og:description' && entry.property !== 'og:title'
      )
      .map((entry) => ({ ...entry }))

    const meta: ContentMetaEntry[] = [...passthroughMeta]

    if (resolvedTitle) {
      meta.push(
        {
          key: 'og:title',
          property: 'og:title',
          content: resolvedTitle
        },
        {
          key: 'twitter:title',
          name: 'twitter:title',
          content: resolvedTitle
        }
      )
    }

    if (resolvedDescription) {
      meta.push(
        {
          key: 'description',
          name: 'description',
          content: resolvedDescription
        },
        {
          key: 'og:description',
          property: 'og:description',
          content: resolvedDescription
        },
        {
          key: 'twitter:description',
          name: 'twitter:description',
          content: resolvedDescription
        }
      )
    }

    return {
      title: resolvedTitle,
      meta
    }
  })
}
