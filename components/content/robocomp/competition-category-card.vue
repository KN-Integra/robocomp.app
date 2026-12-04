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
  regulationsUrl?: string
  regulationsUrls?: string[] | string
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

const downloadUrls = computed<string[]>(() => {
  if (Array.isArray(props.regulationsUrls)) {
    return props.regulationsUrls.filter((url) => typeof url === 'string' && url.trim().length > 0)
  }

  if (typeof props.regulationsUrls === 'string' && props.regulationsUrls.trim().length > 0) {
    try {
      const parsed: unknown = JSON.parse(props.regulationsUrls)
      if (Array.isArray(parsed)) {
        return parsed.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
      }
    } catch {
      return [props.regulationsUrls.trim()]
    }
  }

  if (typeof props.regulationsUrl === 'string' && props.regulationsUrl.trim().length > 0) {
    return [props.regulationsUrl.trim()]
  }

  return []
})

function extractFilename(url: string): string {
  const cleanUrl = url.split('?')[0].split('#')[0]
  const lastSegment = cleanUrl.split('/').pop()
  return lastSegment || 'regulations.pdf'
}

function triggerSingleDownload(url: string): void {
  const link = document.createElement('a')
  link.href = encodeURI(url)
  link.download = extractFilename(url)
  link.rel = 'noopener noreferrer'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function downloadAllRegulations(): void {
  downloadUrls.value.forEach((url, index) => {
    if (index === 0) {
      triggerSingleDownload(url)
      return
    }

    window.setTimeout(() => {
      triggerSingleDownload(url)
    }, index * 150)
  })
}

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
      <div class="w-11 h-11 shrink-0 flex items-center justify-center">
        <img :src="props.iconSrc" :alt="resolvedTitle" loading="lazy" class="w-full h-full object-contain" />
      </div>

      <h3 class="font-orbitron text-lg font-semibold text-robocomp-white m-0 text-left leading-snug">
        {{ resolvedTitle }}
      </h3>
    </div>

    <div class="category-photo-frame w-full aspect-square overflow-hidden rounded-sm">
      <img :src="props.photoSrc" :alt="resolvedTitle" loading="lazy" class="w-full h-full object-cover" />
    </div>

    <div class="category-card-body text-sm md:text-base text-robocomp-light-1 leading-relaxed flex-1 text-left">
      <slot v-if="activeSlotName === 'pl'" name="pl"></slot>
      <slot v-else-if="activeSlotName === 'en'" name="en"></slot>
      <slot v-else></slot>
    </div>

    <div v-if="downloadUrls.length > 0" class="mt-auto pt-2">
      <button
        v-if="downloadUrls.length > 1"
        type="button"
        class="category-action-btn font-oxanium text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] select-none"
        @click="downloadAllRegulations"
      >
        <lazy-client-only>
          <fa-icon icon="fa-solid fa-download" class="w-3.5 h-3.5 shrink-0" />
        </lazy-client-only>
        <span>{{ t(UI_TRANSLATIONS.about.downloadRegulations) }}</span>
      </button>

      <a
        v-else
        :href="encodeURI(downloadUrls[0])"
        target="_blank"
        rel="noopener noreferrer"
        :download="extractFilename(downloadUrls[0])"
        class="category-action-btn font-oxanium text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] select-none"
      >
        <lazy-client-only>
          <fa-icon icon="fa-solid fa-download" class="w-3.5 h-3.5 shrink-0" />
        </lazy-client-only>
        <span>{{ t(UI_TRANSLATIONS.about.downloadRegulations) }}</span>
      </a>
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
