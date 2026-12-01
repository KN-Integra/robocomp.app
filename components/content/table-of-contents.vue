<script setup lang="ts">
// @ts-expect-error - Vue 3 Treeview has no types
import Tree from 'vue3-treeview'

import { extractLocalizedTocLinks } from '~/helpers/extractLocalizedToc'
import { flatToCtoTree } from '~/helpers/nestedTocToFlat'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { MdcAstNode } from '~/helpers/extractLocalizedToc'
import type { ToCFlatNode } from '~/types'

const { page } = useContent()
const { locale, t } = useLocale()

const nodes = ref<{ [key: string]: ToCFlatNode }>({})
const config = ref<{
  roots: string[]
  keyboardNavigation: boolean
  editable: boolean
}>({
  roots: [],
  keyboardNavigation: true,
  editable: false
})

watch(
  [() => page.value?.body, locale],
  ([body, activeLocale]) => {
    const localizedLinks = extractLocalizedTocLinks(body as MdcAstNode | null | undefined, activeLocale)
    const treeNodes = flatToCtoTree(localizedLinks)
    nodes.value = treeNodes
    config.value.roots = Object.values(treeNodes)
      .filter((node) => node.parent === null)
      .map((node) => node.id)
  },
  { immediate: true }
)

function onNodeClick(node: ToCFlatNode | null) {
  if (!node) {
    return
  }

  const element = document.querySelector(`[href="#${node.id}"]`) || document.getElementById(node.id)
  if (!element) {
    return
  }

  element.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}
</script>

<template>
  <div class="border rounded-lg p-4 shadow-md bg-neutral-800 border-neutral-700">
    <span class="text-sm text-neutral-500">{{ t(UI_TRANSLATIONS.toc.title) }}</span>

    <tree :nodes="nodes" :config="config" @node-focus="onNodeClick" />
  </div>
</template>
