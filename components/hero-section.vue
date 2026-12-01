<template>
  <section
    ref="heroSectionRef"
    class="hero-section relative w-full min-h-screen shrink-0 z-10 flex flex-col"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointercancel="handlePointerCancel"
  >
    <div class="hero-gradient-bg pointer-events-none absolute inset-x-0 top-0 -bottom-32 z-0" aria-hidden="true"></div>

    <HeroPhotoLayer
      :photo-src="activePhotoSrc"
      :photo-rect="photoRect"
      :visible="photoVisible"
      :fade-duration-ms="photoFadeMs"
    />

    <HeroHexField
      :hero-height="heroHeight"
      :cursor-x="cursorX"
      :cursor-y="cursorY"
      :cursor-active="cursorActive"
      :photo-rect="photoRect"
      :photo-window-open="photoWindowOpen"
      :photo-transition-ms="photoTransitionMs"
    />

    <HeroLedStrips />

    <div
      class="relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-12 md:px-14 lg:px-20 xl:px-24 pt-28 pb-12 flex flex-col md:flex-row items-center justify-center md:justify-between gap-8 md:gap-6 lg:gap-10 xl:gap-12"
    >
      <div class="w-full md:w-[50%] lg:w-[50%] flex flex-col justify-center items-start gap-6 md:gap-4 lg:gap-7">
        <img
          src="/logo/robocomp_logotyp_z_data.png"
          alt="ROBOCOMP 2027"
          class="w-full max-w-[480px] md:max-w-[340px] lg:max-w-[520px] xl:max-w-[600px] h-auto object-contain select-none"
        />

        <div
          class="hero-content-body text-robocomp-light-1 text-base md:text-sm lg:text-lg leading-relaxed max-w-[600px]"
        >
          <ContentRenderer v-if="heroContent" :value="heroContent">
            <template #empty>
              <p>{{ t(UI_TRANSLATIONS.hero.fallbackDescription) }}</p>
            </template>
          </ContentRenderer>
          <p v-else>{{ t(UI_TRANSLATIONS.hero.fallbackDescription) }}</p>
        </div>

        <NuxtLink
          to="/registration"
          class="hero-cta-btn inline-flex items-center justify-center rounded-none bg-robocomp-blue px-8 py-4 md:px-6 md:py-3 lg:px-8 lg:py-4 font-oxanium text-sm md:text-xs lg:text-base font-semibold uppercase tracking-[0.18em] text-robocomp-white no-underline select-none"
        >
          {{ t(UI_TRANSLATIONS.hero.cta) }}
        </NuxtLink>

        <div class="mt-2 md:mt-1 lg:mt-4 flex flex-wrap items-center gap-6 md:gap-4 lg:gap-8">
          <div class="flex items-center gap-5 sm:gap-6 md:gap-3.5 lg:gap-6 shrink-0">
            <NuxtLink
              to="https://www.agh.edu.pl/"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="t(UI_TRANSLATIONS.hero.aghAria)"
              class="linked-image-white inline-flex items-center shrink-0 no-underline"
            >
              <img
                src="/logo/agh.jpg"
                alt="AGH"
                class="h-12 sm:h-14 md:h-9 lg:h-14 w-auto object-contain select-none"
              />
            </NuxtLink>

            <div class="h-11 sm:h-12 md:h-8 lg:h-12 w-px bg-robocomp-white/80 shrink-0" aria-hidden="true"></div>

            <NuxtLink
              to="http://www.integra.agh.edu.pl/"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="t(UI_TRANSLATIONS.hero.integraAria)"
              class="linked-image-white inline-flex items-center shrink-0 no-underline"
            >
              <img
                src="/logo/integra.png"
                :alt="t(UI_TRANSLATIONS.hero.integraAria)"
                class="h-12 sm:h-14 md:h-9 lg:h-14 w-auto object-contain select-none"
              />
            </NuxtLink>
          </div>

          <HeroCountdown class="md:scale-[0.82] md:origin-left lg:scale-100" />
        </div>
      </div>

      <div
        class="hero-photo-column hidden md:flex md:w-[46%] lg:w-[46%] items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        <div
          ref="photoStageRef"
          class="hero-photo-stage w-full max-w-[300px] lg:max-w-[440px] xl:max-w-[520px] aspect-[4/3] pointer-events-none"
        ></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { DEFAULT_DISPLAY_PREFERENCES, normalizeDisplayPreferences } from '@/helpers/displayPreferences'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { DisplayPreferences, HeroPhotoShowcasePreferences } from '@/helpers/displayPreferences'
import type { HeroPhotoWindowRect } from '~/helpers/heroHexGrid'

const TOUCH_FADE_DELAY_MS = 1200
const DEFAULT_HERO_HEIGHT = 900
const TABLET_MIN_WIDTH = 768

const { t } = useLocale()
const displayPreferences = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)
const heroPhotos = useState<string[]>('robocomp-hero-photos', () => [])

const { data: heroContent } = await useAsyncData('hero-main-page', async () => {
  try {
    return await queryContent('/main_page').findOne()
  } catch {
    return null
  }
})

const heroSectionRef = ref<HTMLElement | null>(null)
const photoStageRef = ref<HTMLDivElement | null>(null)
const heroHeight = ref<number>(DEFAULT_HERO_HEIGHT)
const cursorX = ref<number | null>(null)
const cursorY = ref<number | null>(null)
const cursorActive = ref<boolean>(false)

const photoRect = ref<HeroPhotoWindowRect | null>(null)
const currentPhotoIndex = ref<number>(0)
const photoWindowOpen = ref<boolean>(false)
const photoVisible = ref<boolean>(false)
const photoFadeMs = ref<number>(320)

const showcasePrefs = computed<HeroPhotoShowcasePreferences>(
  () => normalizeDisplayPreferences(displayPreferences.value, DEFAULT_DISPLAY_PREFERENCES).hexagons.heroPhotoShowcase
)
const photoTransitionMs = computed(() => Math.round(showcasePrefs.value.transitionDurationSeconds * 1000))

const activePhotoSrc = computed<string | null>(() => {
  const photos = heroPhotos.value
  if (photos.length === 0 || !photoRect.value) {
    return null
  }
  return photos[currentPhotoIndex.value % photos.length] ?? null
})

let resizeObserver: ResizeObserver | null = null
let touchFadeTimer: ReturnType<typeof setTimeout> | null = null
let showcasePhaseTimer: ReturnType<typeof setTimeout> | null = null
let showcaseFadeTimer: ReturnType<typeof setTimeout> | null = null
let reducedMotionQuery: MediaQueryList | null = null
let showcaseStarted = false
let isMounted = false
const preloadedUrls = new Set<string>()

function clearTouchFadeTimer(): void {
  if (touchFadeTimer !== null) {
    clearTimeout(touchFadeTimer)
    touchFadeTimer = null
  }
}

function clearShowcaseTimers(): void {
  if (showcasePhaseTimer !== null) {
    clearTimeout(showcasePhaseTimer)
    showcasePhaseTimer = null
  }
  if (showcaseFadeTimer !== null) {
    clearTimeout(showcaseFadeTimer)
    showcaseFadeTimer = null
  }
}

function preloadPhotoAt(index: number): void {
  if (typeof Image === 'undefined') {
    return
  }
  const photos = heroPhotos.value
  if (photos.length === 0) {
    return
  }
  const url = photos[((index % photos.length) + photos.length) % photos.length]
  if (!url || preloadedUrls.has(url)) {
    return
  }
  preloadedUrls.add(url)
  const img = new Image()
  img.src = url
}

function isSameRect(a: HeroPhotoWindowRect | null, b: HeroPhotoWindowRect | null): boolean {
  if (a === b) {
    return true
  }
  if (!a || !b) {
    return false
  }
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
}

function measureHeroLayout(): void {
  const el = heroSectionRef.value
  if (!el) {
    return
  }
  const heroBox = el.getBoundingClientRect()
  const rectHeight = Math.ceil(heroBox.height)
  heroHeight.value = rectHeight > 0 ? rectHeight : window.innerHeight

  const stageEl = photoStageRef.value
  if (!stageEl || window.innerWidth < TABLET_MIN_WIDTH) {
    if (photoRect.value !== null) {
      photoRect.value = null
    }
    return
  }

  const stageBox = stageEl.getBoundingClientRect()
  if (stageBox.width <= 0 || stageBox.height <= 0) {
    if (photoRect.value !== null) {
      photoRect.value = null
    }
    return
  }

  const nextRect: HeroPhotoWindowRect = {
    x: Math.round(stageBox.left - heroBox.left),
    y: Math.round(stageBox.top - heroBox.top),
    width: Math.round(stageBox.width),
    height: Math.round(stageBox.height)
  }

  if (!isSameRect(photoRect.value, nextRect)) {
    photoRect.value = nextRect
  }
}

function isShowcaseEnabled(): boolean {
  return (
    isMounted &&
    Boolean(photoRect.value) &&
    heroPhotos.value.length > 0 &&
    showcasePrefs.value.visibleDurationSeconds > 0 &&
    document.visibilityState !== 'hidden'
  )
}

function stopShowcase(resetIndex = false): void {
  clearShowcaseTimers()
  showcaseStarted = false
  photoWindowOpen.value = false
  photoVisible.value = false
  if (resetIndex) {
    currentPhotoIndex.value = 0
  }
}

function enterClosedPausePhase(): void {
  clearShowcaseTimers()
  if (!isShowcaseEnabled()) {
    stopShowcase()
    return
  }

  const photos = heroPhotos.value
  currentPhotoIndex.value = (currentPhotoIndex.value + 1) % photos.length
  preloadPhotoAt(currentPhotoIndex.value)
  preloadPhotoAt(currentPhotoIndex.value + 1)

  const closedMs = Math.round(showcasePrefs.value.closedDurationSeconds * 1000)
  showcasePhaseTimer = setTimeout(() => {
    enterOpenPhase()
  }, closedMs)
}

function enterClosingPhase(): void {
  clearShowcaseTimers()
  if (!isShowcaseEnabled()) {
    stopShowcase()
    return
  }

  const transitionMs = Math.round(showcasePrefs.value.transitionDurationSeconds * 1000)
  photoWindowOpen.value = false

  const fadeOutDelayMs = Math.round(transitionMs * 0.72)
  const fadeOutDurationMs = Math.max(180, Math.round(transitionMs * 0.28))

  showcaseFadeTimer = setTimeout(() => {
    showcaseFadeTimer = null
    photoFadeMs.value = fadeOutDurationMs
    photoVisible.value = false
  }, fadeOutDelayMs)

  showcasePhaseTimer = setTimeout(() => {
    photoVisible.value = false
    enterClosedPausePhase()
  }, transitionMs + 80)
}

function enterOpenPhase(): void {
  clearShowcaseTimers()
  if (!isShowcaseEnabled()) {
    stopShowcase()
    return
  }

  const transitionMs = Math.round(showcasePrefs.value.transitionDurationSeconds * 1000)
  const visibleMs = Math.round(showcasePrefs.value.visibleDurationSeconds * 1000)

  photoFadeMs.value = Math.min(400, Math.round(transitionMs * 0.35))
  photoWindowOpen.value = true
  photoVisible.value = true
  preloadPhotoAt(currentPhotoIndex.value + 1)

  if (reducedMotionQuery?.matches) {
    return
  }

  showcasePhaseTimer = setTimeout(() => {
    enterClosingPhase()
  }, transitionMs + visibleMs)
}

function startShowcaseLoop(): void {
  clearShowcaseTimers()
  if (!isShowcaseEnabled()) {
    stopShowcase()
    return
  }

  showcaseStarted = true
  preloadPhotoAt(currentPhotoIndex.value)
  preloadPhotoAt(currentPhotoIndex.value + 1)

  if (reducedMotionQuery?.matches) {
    photoFadeMs.value = 0
    photoWindowOpen.value = true
    photoVisible.value = true
    return
  }

  photoWindowOpen.value = false
  photoVisible.value = false

  const initialDelayMs = Math.round(showcasePrefs.value.initialDelaySeconds * 1000)
  showcasePhaseTimer = setTimeout(() => {
    enterOpenPhase()
  }, initialDelayMs)
}

function handleVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    stopShowcase()
    return
  }
  measureHeroLayout()
  if (isShowcaseEnabled()) {
    startShowcaseLoop()
  }
}

function handleReducedMotionChange(): void {
  if (!isShowcaseEnabled()) {
    stopShowcase()
    return
  }
  startShowcaseLoop()
}

function updateCursorFromEvent(event: PointerEvent): void {
  const el = heroSectionRef.value
  if (!el) {
    return
  }
  const rect = el.getBoundingClientRect()
  cursorX.value = event.clientX - rect.left
  cursorY.value = event.clientY - rect.top
  cursorActive.value = true
}

function handlePointerMove(event: PointerEvent): void {
  clearTouchFadeTimer()
  updateCursorFromEvent(event)
}

function handlePointerDown(event: PointerEvent): void {
  clearTouchFadeTimer()
  updateCursorFromEvent(event)
}

function handlePointerLeave(event: PointerEvent): void {
  if (event.pointerType === 'touch') {
    return
  }
  clearTouchFadeTimer()
  cursorActive.value = false
}

function handlePointerUp(event: PointerEvent): void {
  if (event.pointerType !== 'touch') {
    return
  }
  updateCursorFromEvent(event)
  clearTouchFadeTimer()
  touchFadeTimer = setTimeout(() => {
    cursorActive.value = false
    touchFadeTimer = null
  }, TOUCH_FADE_DELAY_MS)
}

function handlePointerCancel(): void {
  clearTouchFadeTimer()
  cursorActive.value = false
}

watch(
  [photoRect, () => heroPhotos.value.length, showcasePrefs],
  () => {
    if (!isMounted) {
      return
    }
    if (!isShowcaseEnabled()) {
      stopShowcase(photoRect.value === null)
      return
    }
    if (!showcaseStarted) {
      startShowcaseLoop()
    }
  },
  { deep: true }
)

onMounted(() => {
  isMounted = true
  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  heroHeight.value = window.innerHeight
  measureHeroLayout()

  const el = heroSectionRef.value
  const stageEl = photoStageRef.value
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      measureHeroLayout()
    })
    if (el) {
      resizeObserver.observe(el)
    }
    if (stageEl) {
      resizeObserver.observe(stageEl)
    }
  }

  window.addEventListener('resize', measureHeroLayout)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange)

  if (isShowcaseEnabled()) {
    startShowcaseLoop()
  }
})

onBeforeUnmount(() => {
  isMounted = false
  clearTouchFadeTimer()
  stopShowcase()
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', measureHeroLayout)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionQuery?.removeEventListener('change', handleReducedMotionChange)
})
</script>

<style>
.hero-section,
.hero-gradient-bg {
  transition: none !important;
}

.hero-gradient-bg {
  background-color: rgb(var(--robocomp-dark-2));
  background-image:
    radial-gradient(
      ellipse 62% 92% at 96% 74%,
      rgb(var(--robocomp-blue) / 72%) 0%,
      rgb(var(--robocomp-blue) / 44%) 32%,
      rgb(var(--robocomp-blue) / 16%) 62%,
      transparent 100%
    ),
    radial-gradient(
      ellipse 52% 68% at 92% 18%,
      rgb(var(--robocomp-blue) / 46%) 0%,
      rgb(var(--robocomp-blue) / 18%) 48%,
      transparent 100%
    ),
    linear-gradient(
      270deg,
      rgb(var(--robocomp-blue) / 92%) 0%,
      rgb(var(--robocomp-blue) / 62%) 10%,
      rgb(var(--robocomp-blue) / 28%) 28%,
      rgb(var(--robocomp-blue) / 8%) 48%,
      transparent 60%
    ),
    radial-gradient(
      ellipse 40% 74% at 2% 24%,
      rgb(var(--robocomp-red) / 62%) 0%,
      rgb(var(--robocomp-red) / 32%) 36%,
      rgb(var(--robocomp-red) / 10%) 72%,
      transparent 100%
    ),
    linear-gradient(
      90deg,
      rgb(var(--robocomp-red) / 88%) 0%,
      rgb(var(--robocomp-red) / 50%) 6%,
      rgb(var(--robocomp-red) / 18%) 18%,
      rgb(var(--robocomp-red) / 4%) 32%,
      transparent 40%
    );
  /* stylelint-disable-next-line property-no-vendor-prefix */
  -webkit-mask-image: linear-gradient(to bottom, black 0%, black calc(100% - 140px), transparent 100%);
  mask-image: linear-gradient(to bottom, black 0%, black calc(100% - 140px), transparent 100%);
}

.hero-content-body p {
  margin: 0;
}

.hero-content-body p + p {
  margin-top: 0.75rem;
}

.hero-content-body strong {
  color: rgb(var(--robocomp-white));
  font-weight: 600;
}

.hero-content-body a {
  color: rgb(var(--robocomp-blue));
  text-decoration: underline;
}

.hero-cta-btn {
  border: 1px solid rgb(var(--robocomp-blue));
  box-shadow: 0 0 12px rgb(var(--robocomp-blue) / 28%);
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    filter 0.25s ease,
    transform 0.25s ease;
}

.hero-cta-btn:hover {
  filter: brightness(1.08);
  box-shadow:
    0 0 18px rgb(var(--robocomp-blue) / 65%),
    0 0 36px rgb(var(--robocomp-blue) / 30%);
  transform: translateY(-1px);
}

.hero-cta-btn:active {
  transform: translateY(0);
}

.hero-cta-btn:focus-visible {
  outline: 2px solid rgb(var(--robocomp-white));
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .hero-cta-btn,
  .hero-cta-btn:hover {
    transform: none;
    transition: none;
  }
}
</style>
