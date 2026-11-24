<script setup lang="ts">
import { pickLocalizedText } from '~/helpers/i18n'
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'CompetitionCategoryCard'
})

const props = defineProps<{
  titlePl: string
  titleEn?: string
  iconSrc: string
  photoSrc: string
  regulationsUrl: string
  directDownload?: boolean
}>()

const slots = useSlots()
const { locale, t } = useLocale()

const resolvedTitle = computed(() =>
  pickLocalizedText(
    {
      pl: props.titlePl,
      en: props.titleEn
    },
    locale.value
  )
)

const encodedUrl = computed(() => encodeURI(props.regulationsUrl))

const activeSlotName = computed<'pl' | 'en' | 'default'>(() => {
  if (slots.pl || slots.en) {
    if (locale.value === 'en') {
      return slots.en ? 'en' : 'pl'
    }
    return slots.pl ? 'pl' : 'en'
  }
  return 'default'
})
</script>

<template>
  <article
    class="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] flex flex-col bg-transparent border border-robocomp-blue/50 p-5 gap-4 rounded-sm"
  >
    <div class="flex items-center gap-3.5">
      <div class="w-11 h-11 shrink-0 rounded-sm bg-robocomp-white/95 p-1.5 flex items-center justify-center">
        <img :src="props.iconSrc" :alt="resolvedTitle" loading="lazy" class="w-full h-full object-contain" />
      </div>

      <h3 class="font-orbitron text-lg font-semibold text-robocomp-white m-0 text-left leading-snug">
        {{ resolvedTitle }}
      </h3>
    </div>

    <div class="category-photo-frame w-full aspect-[16/10] overflow-hidden rounded-sm bg-robocomp-white/95">
      <img :src="props.photoSrc" :alt="resolvedTitle" loading="lazy" class="w-full h-full object-contain" />
    </div>

    <div class="category-card-body text-sm md:text-base text-robocomp-light-1 leading-relaxed flex-1 text-left">
      <slot v-if="activeSlotName === 'pl'" name="pl"></slot>
      <slot v-else-if="activeSlotName === 'en'" name="en"></slot>
      <slot v-else></slot>
    </div>

    <div class="mt-auto pt-2">
      <a
        v-if="props.directDownload"
        :href="encodedUrl"
        target="_blank"
        rel="noopener noreferrer"
        download
        class="category-action-btn font-oxanium text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] select-none"
      >
        <lazy-client-only>
          <fa-icon icon="fa-solid fa-download" class="w-3.5 h-3.5 shrink-0" />
        </lazy-client-only>
        <span>{{ t(UI_TRANSLATIONS.about.downloadRegulations) }}</span>
      </a>

      <NuxtLink
        v-else
        :to="props.regulationsUrl"
        class="category-action-btn font-oxanium text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] select-none"
      >
        <lazy-client-only>
          <fa-icon icon="fa-solid fa-arrow-up-right-from-square" class="w-3.5 h-3.5 shrink-0" />
        </lazy-client-only>
        <span>{{ t(UI_TRANSLATIONS.about.viewRegulations) }}</span>
      </NuxtLink>
    </div>
  </article>
</template>

<style>
.category-card-body p {
  margin: 0;
  text-align: left;
}

.category-card-body p + p {
  margin-top: 0.5rem;
}
</style>
