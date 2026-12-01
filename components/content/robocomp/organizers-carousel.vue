<script setup lang="ts">
import { DEFAULT_DISPLAY_PREFERENCES } from '~/helpers/displayPreferences'
import {
  ORGANIZER_CARD_GAP_PX,
  ORGANIZER_CARD_WIDTH_DESKTOP_PX,
  ORGANIZER_CARD_WIDTH_MOBILE_PX,
  computeMarqueeLayout,
  resolveOrganizerPhotoUrl
} from '~/helpers/organizers'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { DisplayPreferences } from '~/helpers/displayPreferences'
import type { OrganizerRecord, ResolvedOrganizerRecord } from '~/helpers/organizers'

defineOptions({
  name: 'OrganizersCarousel'
})

interface RepeatedOrganizerItem {
  key: string
  isDuplicate: boolean
  organizer: ResolvedOrganizerRecord
}

const { t } = useLocale()
const rawOrganizers = useState<OrganizerRecord[]>('robocomp-organizers', () => [])
const displayPreferences = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)

const viewportRef = ref<HTMLDivElement | null>(null)
const viewportWidth = ref(1920)
const windowWidth = ref(1920)
const isReducedMotion = ref(false)

let resizeObserver: ResizeObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null

const organizers = computed<ResolvedOrganizerRecord[]>(() =>
  rawOrganizers.value.map((organizer) => ({
    ...organizer,
    photoUrl: resolveOrganizerPhotoUrl(organizer.photoFilename)
  }))
)

const cardWidth = computed(() =>
  windowWidth.value < 640 ? ORGANIZER_CARD_WIDTH_MOBILE_PX : ORGANIZER_CARD_WIDTH_DESKTOP_PX
)

const scrollSpeedPxPerSecond = computed(
  () =>
    displayPreferences.value?.organizersCarousel?.scrollSpeedPxPerSecond ??
    DEFAULT_DISPLAY_PREFERENCES.organizersCarousel.scrollSpeedPxPerSecond
)

const marqueeLayout = computed(() =>
  computeMarqueeLayout(
    organizers.value.length,
    viewportWidth.value,
    cardWidth.value,
    ORGANIZER_CARD_GAP_PX,
    scrollSpeedPxPerSecond.value
  )
)

const shouldAnimate = computed(() => marqueeLayout.value.isAnimated && !isReducedMotion.value)

const repeatedGroup = computed<RepeatedOrganizerItem[]>(() => {
  const list = organizers.value
  if (list.length === 0) {
    return []
  }

  const repeatCount = shouldAnimate.value ? marqueeLayout.value.groupRepeats : 1
  const items: RepeatedOrganizerItem[] = []

  for (let repeatIndex = 0; repeatIndex < repeatCount; repeatIndex++) {
    for (const organizer of list) {
      items.push({
        key: `${repeatIndex}-${organizer.id}`,
        isDuplicate: repeatIndex > 0,
        organizer
      })
    }
  }

  return items
})

const trackStyle = computed<Record<string, string>>(() => {
  if (!shouldAnimate.value) {
    return {}
  }

  return {
    '--organizers-marquee-duration': `${marqueeLayout.value.durationSeconds.toFixed(3)}s`,
    '--organizers-marquee-distance': `-${marqueeLayout.value.groupWidthPx}px`
  }
})

function syncViewportWidth(): void {
  if (typeof window === 'undefined') {
    return
  }

  if (window.innerWidth > 0) {
    windowWidth.value = window.innerWidth
  }

  const measured = viewportRef.value?.clientWidth || window.innerWidth
  if (measured > 0) {
    viewportWidth.value = measured
  }
}

function handleReducedMotionChange(): void {
  isReducedMotion.value = Boolean(reducedMotionQuery?.matches)
}

onMounted(() => {
  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  isReducedMotion.value = reducedMotionQuery.matches
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange)

  syncViewportWidth()

  if (viewportRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncViewportWidth()
    })
    resizeObserver.observe(viewportRef.value)
  }

  window.addEventListener('resize', syncViewportWidth)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', syncViewportWidth)
  reducedMotionQuery?.removeEventListener('change', handleReducedMotionChange)
})
</script>

<template>
  <section
    v-if="organizers.length > 0"
    class="about-wide-block organizers-carousel-section not-prose my-6"
    :aria-label="t(UI_TRANSLATIONS.about.organizersAria)"
  >
    <div
      ref="viewportRef"
      class="organizers-carousel-viewport"
      :class="shouldAnimate ? 'organizers-carousel-viewport-animated' : 'organizers-carousel-viewport-static'"
    >
      <div
        class="organizers-carousel-track"
        :class="shouldAnimate ? 'organizers-carousel-track-animated' : 'organizers-carousel-track-static'"
        :style="trackStyle"
      >
        <div class="organizers-carousel-group">
          <OrganizerCard
            v-for="item in repeatedGroup"
            :key="item.key"
            :name="item.organizer.name"
            :title-pl="item.organizer.titlePl"
            :title-en="item.organizer.titleEn"
            :photo-url="item.organizer.photoUrl"
            :aria-hidden="item.isDuplicate ? 'true' : undefined"
          />
        </div>

        <div v-if="shouldAnimate" class="organizers-carousel-group" aria-hidden="true">
          <OrganizerCard
            v-for="item in repeatedGroup"
            :key="`loop-${item.key}`"
            :name="item.organizer.name"
            :title-pl="item.organizer.titlePl"
            :title-en="item.organizer.titleEn"
            :photo-url="item.organizer.photoUrl"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style>
.organizers-carousel-section {
  position: relative;
  left: 50%;
  width: calc(100vw - 32px);
  max-width: none;
  margin-left: calc(-50vw + 16px);
}

.organizers-carousel-viewport {
  position: relative;
  width: 100%;
  padding-block: 2rem;
  overflow-x: hidden;
  transition: none !important;
}

.organizers-carousel-viewport-animated {
  mask-image: linear-gradient(to right, transparent 0, #000 48px, #000 calc(100% - 48px), transparent 100%);
}

@media (width >= 768px) {
  .organizers-carousel-section {
    width: calc(100vw - 128px);
    margin-left: calc(-50vw + 64px);
  }

  .organizers-carousel-viewport-animated {
    mask-image: linear-gradient(to right, transparent 0, #000 100px, #000 calc(100% - 100px), transparent 100%);
  }
}

@media (width >= 1024px) {
  .organizers-carousel-section {
    width: calc(100vw - 224px);
    margin-left: calc(-50vw + 112px);
  }

  .organizers-carousel-viewport-animated {
    mask-image: linear-gradient(to right, transparent 0, #000 130px, #000 calc(100% - 130px), transparent 100%);
  }
}

.organizers-carousel-viewport-static {
  overflow-x: auto;
  padding-inline: 1.5rem;
}

.organizers-carousel-track {
  display: flex;
  width: max-content;
  will-change: transform;
  transition: none !important;
}

.organizers-carousel-track-static {
  margin-inline: auto;
}

.organizers-carousel-track-animated {
  animation: organizers-marquee var(--organizers-marquee-duration, 40s) linear infinite;
}

.organizers-carousel-group {
  display: flex;
  flex-shrink: 0;
  align-items: stretch;
  gap: 1.5rem;
  padding-right: 1.5rem;
  transition: none !important;
}

.organizers-carousel-track-static .organizers-carousel-group {
  padding-right: 0;
}

@keyframes organizers-marquee {
  from {
    transform: translate3d(0, 0, 0);
  }

  to {
    transform: translate3d(var(--organizers-marquee-distance, -50%), 0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .organizers-carousel-track-animated {
    animation: none;
  }
}
</style>
