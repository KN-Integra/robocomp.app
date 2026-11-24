<script setup lang="ts">
import { MAX_SNIPPET_DEPTH, resolveSnippetPaths } from '~/helpers/contentSnippets'

import type { InjectionKey } from 'vue'

defineOptions({
  name: 'ContentSnippet'
})

const SNIPPET_ANCESTORS_KEY: InjectionKey<readonly string[]> = Symbol('robocomp-snippet-ancestors')

const props = defineProps<{
  name: string
}>()

const ancestors = inject(SNIPPET_ANCESTORS_KEY, [])
const $route = useRoute()

const candidatePaths = computed(() => resolveSnippetPaths(props.name, $route.path))
const isDepthExceeded = ancestors.length >= MAX_SNIPPET_DEPTH
const safeCandidates = computed(() =>
  isDepthExceeded ? [] : candidatePaths.value.filter((candidatePath) => !ancestors.includes(candidatePath))
)

// Must be called synchronously before the first `await` so nested snippets inherit the ancestor chain.
provide(SNIPPET_ANCESTORS_KEY, [...ancestors, ...safeCandidates.value])

if (import.meta.dev) {
  if (candidatePaths.value.length === 0) {
    console.warn(`[content-snippet] Invalid snippet name: "${String(props.name)}"`)
  } else if (isDepthExceeded) {
    console.warn(`[content-snippet] Max snippet nesting depth (${MAX_SNIPPET_DEPTH}) exceeded for "${props.name}"`)
  } else if (safeCandidates.value.length === 0) {
    console.warn(
      `[content-snippet] Cyclic snippet reference detected for "${props.name}" (ancestors: ${ancestors.join(' -> ')})`
    )
  }
}

const asyncKey =
  safeCandidates.value.length > 0
    ? `content-snippet:${safeCandidates.value.join('|')}`
    : `content-snippet:blocked:${ancestors.length}:${String(props.name)}`

const { data: snippet } = await useAsyncData(
  asyncKey,
  async () => {
    const activeCandidates = isDepthExceeded
      ? []
      : resolveSnippetPaths(props.name, $route.path).filter((candidatePath) => !ancestors.includes(candidatePath))

    if (activeCandidates.length === 0) {
      return null
    }

    for (const candidatePath of activeCandidates) {
      try {
        const doc = await queryContent().where({ _path: candidatePath, _partial: true }).findOne()
        if (doc) {
          return doc
        }
      } catch {
        // Missing partial document falls through to the next candidate or fallback slot.
      }
    }

    if (import.meta.dev) {
      console.warn(`[content-snippet] Snippet not found at path(s): ${activeCandidates.join(', ')}`)
    }

    return null
  },
  {
    watch: [() => props.name, () => $route.path]
  }
)
</script>

<template>
  <ContentRenderer v-if="snippet" :value="snippet" :excerpt="false" class="content-snippet flex flex-col">
    <template #empty></template>
  </ContentRenderer>
  <slot v-else name="fallback"></slot>
</template>
