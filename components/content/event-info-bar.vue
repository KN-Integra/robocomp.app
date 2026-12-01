<script setup lang="ts">
import { pickLocalizedText } from '~/helpers/i18n'
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'EventInfoBar'
})

const props = withDefaults(
  defineProps<{
    datePl?: string
    dateEn?: string
    locationPl?: string
    locationEn?: string
  }>(),
  {
    datePl: 'kiedyś',
    dateEn: 'someday',
    locationPl: 'gdzieś',
    locationEn: 'somewhere'
  }
)

const { locale, t } = useLocale()

const resolvedDate = computed(() => pickLocalizedText({ pl: props.datePl, en: props.dateEn }, locale.value))
const resolvedLocation = computed(() => pickLocalizedText({ pl: props.locationPl, en: props.locationEn }, locale.value))
</script>

<template>
  <div
    class="about-wide-block not-prose my-8 border border-robocomp-blue/40 bg-transparent px-6 py-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-4"
    role="region"
    :aria-label="t(UI_TRANSLATIONS.home.eventInfo.ariaLabel)"
  >
    <div class="inline-flex items-center gap-3 text-base md:text-lg">
      <lazy-client-only>
        <fa-icon icon="fa-regular fa-calendar" class="w-5 h-5 text-robocomp-blue shrink-0" />
      </lazy-client-only>
      <span class="font-semibold text-robocomp-blue">{{ t(UI_TRANSLATIONS.home.eventInfo.whenLabel) }}</span>
      <span class="text-robocomp-white font-medium">{{ resolvedDate }}</span>
    </div>

    <div class="hidden sm:block h-6 w-px bg-robocomp-blue/35" aria-hidden="true"></div>

    <div class="inline-flex items-center gap-3 text-base md:text-lg">
      <lazy-client-only>
        <fa-icon icon="fa-solid fa-location-dot" class="w-5 h-5 text-robocomp-blue shrink-0" />
      </lazy-client-only>
      <span class="font-semibold text-robocomp-blue">{{ t(UI_TRANSLATIONS.home.eventInfo.whereLabel) }}</span>
      <span class="text-robocomp-white font-medium">{{ resolvedLocation }}</span>
    </div>
  </div>
</template>
