<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'PreviousEditionsStats'
})

const props = defineProps<{
  years?: string[]
}>()

const { t } = useLocale()

const availableYears = computed(() => (props.years && props.years.length > 0 ? props.years : ['2025', '2024']))
const selectedYear = ref(availableYears.value[0])

watch(availableYears, (nextYears) => {
  if (!nextYears.includes(selectedYear.value)) {
    selectedYear.value = nextYears[0]
  }
})
</script>

<template>
  <div class="about-wide-block not-prose flex flex-col gap-6 my-8">
    <div
      class="flex flex-wrap items-center justify-center gap-3"
      role="group"
      :aria-label="t(UI_TRANSLATIONS.about.editionSelectorAria)"
    >
      <button
        v-for="year in availableYears"
        :key="year"
        type="button"
        class="edition-tab-btn px-5 py-2 rounded-sm border font-oxanium text-sm uppercase tracking-wider font-semibold cursor-pointer"
        :class="selectedYear === year ? 'edition-tab-btn-active' : 'edition-tab-btn-inactive'"
        :aria-pressed="selectedYear === year"
        @click="selectedYear = year"
      >
        {{ t(UI_TRANSLATIONS.about.editionLabel, { year }) }}
      </button>
    </div>

    <CompetitionsChart :year="selectedYear" />
    <StatsTables :year="selectedYear" />
  </div>
</template>

<style>
.edition-tab-btn {
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease,
    filter 0.2s ease;
}

.edition-tab-btn-active {
  background-color: rgb(var(--robocomp-blue));
  border-color: rgb(var(--robocomp-blue));
  color: rgb(var(--robocomp-white));
}

.edition-tab-btn-inactive {
  background-color: transparent;
  border-color: rgb(var(--robocomp-blue) / 45%);
  color: rgb(var(--robocomp-light-1));
}

.edition-tab-btn:hover,
.edition-tab-btn:focus-visible {
  border-color: rgb(var(--robocomp-blue));
  box-shadow:
    0 0 16px rgb(var(--robocomp-blue) / 60%),
    0 0 32px rgb(var(--robocomp-blue) / 25%);
}

.edition-tab-btn-active:hover,
.edition-tab-btn-active:focus-visible {
  filter: brightness(1.08);
}

.edition-tab-btn-inactive:hover,
.edition-tab-btn-inactive:focus-visible {
  color: rgb(var(--robocomp-blue));
}

@media (prefers-reduced-motion: reduce) {
  .edition-tab-btn {
    transition: none;
  }
}
</style>
