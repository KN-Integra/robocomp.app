<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

const { t } = useLocale()

useHead(() => ({
  title: t(UI_TRANSLATIONS.registration.finish.pageTitle)
}))

if (history.state.success === undefined) {
  navigateTo('/registration')
}

const isSuccess = history.state.success === true
const teamName = history.state.teamName as string | undefined
</script>

<template>
  <div class="text-center p-4">
    <div v-if="isSuccess && teamName" class="text-green-700">
      <h1 class="text-2xl font-bold">{{ t(UI_TRANSLATIONS.registration.finish.successTitle) }}</h1>
      <p class="mt-2">
        {{ t(UI_TRANSLATIONS.registration.finish.successTeamPrefix) }}&nbsp;
        <span class="font-bold"> {{ teamName }} </span>.
      </p>
      <p class="mt-1">{{ t(UI_TRANSLATIONS.registration.finish.successEmailInfo) }}</p>
    </div>

    <div v-else class="text-red-600">
      <h1 class="text-2xl font-bold">{{ t(UI_TRANSLATIONS.registration.finish.errorTitle) }}</h1>
      <p class="mt-2">{{ t(UI_TRANSLATIONS.registration.finish.errorBody) }}</p>
    </div>
  </div>
</template>
