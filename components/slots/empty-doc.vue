<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'EmptyDoc'
})

const { t } = useLocale()
</script>

<template>
  <main class="prose prose-invert container mx-auto px-4">
    <h1>{{ t(UI_TRANSLATIONS.slots.emptyDoc) }}</h1>
  </main>
</template>
