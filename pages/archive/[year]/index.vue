<script setup lang="ts">
import EmptyDoc from '~/components/slots/empty-doc.vue'
import NotFound from '~/components/slots/not-found.vue'
import { UI_TRANSLATIONS } from '~/settings/i18n'

definePageMeta({
  layout: 'index-page'
})

const { t } = useLocale()
useLocalizedContentHead(() => t(UI_TRANSLATIONS.meta.homeTitle))
</script>

<template>
  <div class="index-page content-page markdown-content flex flex-col flex-1">
    <main class="container mx-auto my-8 px-4 lg:px-0 flex-1">
      <content-doc :head="false">
        <template #not-found>
          <not-found />
        </template>

        <template #empty>
          <empty-doc />
        </template>
      </content-doc>

      <PartnersSection class="mt-8" logo-size="small" />
    </main>
  </div>
</template>
