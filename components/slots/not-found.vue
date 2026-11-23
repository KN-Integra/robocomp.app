<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'NotFound'
})

const { t } = useLocale()
</script>

<template>
  <main class="prose prose-invert container mx-auto px-4">
    <h1>404</h1>
    <p>{{ t(UI_TRANSLATIONS.slots.notFound) }}</p>
  </main>
</template>
