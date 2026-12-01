import { pickLocalizedText } from '~/helpers/i18n'

import type { Locale } from '~/helpers/i18n'
import type { ToCNode } from '~/types'

export interface MdcAstNode {
  type?: string
  tag?: string
  value?: string
  props?: Record<string, unknown>
  children?: MdcAstNode[]
}

function getSlotLanguage(node: MdcAstNode): Locale | null {
  if (node.tag !== 'template' && node.tag !== 'component-slot') {
    return null
  }

  const propKeys = Object.keys(node.props || {})
  for (const key of propKeys) {
    if (key === 'v-slot:pl' || key === '#pl') {
      return 'pl'
    }
    if (key === 'v-slot:en' || key === '#en') {
      return 'en'
    }
  }

  return null
}

function getLangNodeChildren(node: MdcAstNode, locale: Locale): MdcAstNode[] {
  const children = node.children || []
  const plSlot = children.find((child) => getSlotLanguage(child) === 'pl')
  const enSlot = children.find((child) => getSlotLanguage(child) === 'en')

  if (plSlot || enSlot) {
    const selected = locale === 'en' ? enSlot || plSlot : plSlot || enSlot
    return selected?.children || []
  }

  const props = node.props || {}
  const isPlOnly = props[':pl'] === 'true' || props.pl === true || (props.pl === '' && props.en === undefined)
  const isEnOnly = props[':en'] === 'true' || props.en === true || (props.en === '' && props.pl === undefined)

  if (isPlOnly || isEnOnly) {
    if ((isPlOnly && locale === 'pl') || (isEnOnly && locale === 'en')) {
      return children
    }
    return []
  }

  return children
}

function extractNodeText(node: MdcAstNode, locale: Locale): string {
  if (node.type === 'text') {
    return node.value || ''
  }

  if (node.tag === 'lang') {
    const plText = typeof node.props?.pl === 'string' && node.props.pl.length > 0 ? node.props.pl : undefined
    const enText = typeof node.props?.en === 'string' && node.props.en.length > 0 ? node.props.en : undefined

    if (plText || enText) {
      return pickLocalizedText({ pl: plText, en: enText }, locale)
    }

    return getLangNodeChildren(node, locale)
      .map((child) => extractNodeText(child, locale))
      .join('')
  }

  if (!Array.isArray(node.children)) {
    return ''
  }

  return node.children.map((child) => extractNodeText(child, locale)).join('')
}

/**
 * Extracts table-of-contents links from a parsed `@nuxt/content` AST body for the active locale,
 * filtering `::lang` blocks and applying bidirectional PL <-> EN fallback when a language slot is missing.
 *
 * @param {MdcAstNode | null | undefined} body Parsed document body AST
 * @param {Locale} locale Active locale
 * @returns {ToCNode[]} Hierarchical ToC links (`h2` and nested `h3`)
 */
export function extractLocalizedTocLinks(body: MdcAstNode | null | undefined, locale: Locale): ToCNode[] {
  if (!body || !Array.isArray(body.children)) {
    return []
  }

  const links: ToCNode[] = []

  function walk(nodes: MdcAstNode[]): void {
    for (const node of nodes) {
      if (node.tag === 'lang') {
        walk(getLangNodeChildren(node, locale))
        continue
      }

      if (node.tag === 'h2' || node.tag === 'h3') {
        const id = typeof node.props?.id === 'string' ? node.props.id : ''
        const text = extractNodeText(node, locale).trim()

        if (id && text) {
          const depth = node.tag === 'h2' ? 2 : 3
          const entry: ToCNode = { id, depth, text }

          if (depth === 2) {
            links.push(entry)
          } else if (links.length > 0) {
            const parent = links[links.length - 1]
            parent.children = parent.children || []
            parent.children.push(entry)
          } else {
            links.push(entry)
          }
        }
        continue
      }

      if (Array.isArray(node.children) && node.children.length > 0) {
        walk(node.children)
      }
    }
  }

  walk(body.children)
  return links
}
