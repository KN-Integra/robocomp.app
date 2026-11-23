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

    <HeroHexField :hero-height="heroHeight" :cursor-x="cursorX" :cursor-y="cursorY" :cursor-active="cursorActive" />

    <HeroLedStrips />

    <div
      class="relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-12 md:px-20 lg:px-24 pt-28 pb-12 flex flex-col lg:flex-row items-center lg:items-stretch justify-center lg:justify-between gap-8 lg:gap-12"
    >
      <div class="w-full lg:w-[58%] xl:w-[56%] flex flex-col justify-center items-start gap-6 sm:gap-7">
        <img
          src="/logo/robocomp_logotyp_z_data.png"
          alt="ROBOCOMP 2027"
          class="w-full max-w-[520px] lg:max-w-[620px] h-auto object-contain select-none"
        />

        <div class="hero-content-body text-robocomp-light-1 text-base sm:text-lg leading-relaxed max-w-[600px]">
          <ContentRenderer v-if="heroContent" :value="heroContent">
            <template #empty>
              <p>{{ FALLBACK_HERO_DESCRIPTION }}</p>
            </template>
          </ContentRenderer>
          <p v-else>{{ FALLBACK_HERO_DESCRIPTION }}</p>
        </div>

        <NuxtLink
          to="/registration"
          class="hero-cta-btn inline-flex items-center justify-center rounded-none bg-robocomp-blue px-8 py-4 font-oxanium text-sm sm:text-base font-semibold uppercase tracking-[0.18em] text-robocomp-white no-underline select-none"
        >
          Dołącz do nas
        </NuxtLink>

        <div class="mt-2 sm:mt-4 flex flex-wrap items-center gap-6 sm:gap-8">
          <div class="flex items-center gap-5 sm:gap-6 shrink-0">
            <NuxtLink
              to="https://www.agh.edu.pl/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Akademia Górniczo-Hutnicza"
              class="linked-image-white inline-flex items-center shrink-0 no-underline"
            >
              <img src="/logo/agh.jpg" alt="AGH" class="h-12 sm:h-14 w-auto object-contain select-none" />
            </NuxtLink>

            <div class="h-11 sm:h-12 w-px bg-robocomp-white/80 shrink-0" aria-hidden="true"></div>

            <NuxtLink
              to="http://www.integra.agh.edu.pl/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Koło Naukowe Integra"
              class="linked-image-white inline-flex items-center shrink-0 no-underline"
            >
              <img
                src="/logo/integra.png"
                alt="Koło Naukowe Integra"
                class="h-12 sm:h-14 w-auto object-contain select-none"
              />
            </NuxtLink>
          </div>

          <HeroCountdown />
        </div>
      </div>

      <div
        class="hero-robot-slot w-full lg:w-[42%] xl:w-[44%] items-end justify-center empty:hidden lg:flex pointer-events-none"
        aria-hidden="true"
      >
        <slot name="robot"></slot>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const TOUCH_FADE_DELAY_MS = 1200
const DEFAULT_HERO_HEIGHT = 900
const FALLBACK_HERO_DESCRIPTION =
  'Festiwal robotyki ROBOCOMP to inicjatywa Koła Naukowego Integra. Główną atrakcją będą zawody robotów oraz pokazy firm związanych z robotyką, automatyką i elektroniką.'

const { data: heroContent } = await useAsyncData('hero-main-page', async () => {
  try {
    return await queryContent('/main_page').findOne()
  } catch {
    return null
  }
})

const heroSectionRef = ref<HTMLElement | null>(null)
const heroHeight = ref<number>(DEFAULT_HERO_HEIGHT)
const cursorX = ref<number | null>(null)
const cursorY = ref<number | null>(null)
const cursorActive = ref<boolean>(false)

let resizeObserver: ResizeObserver | null = null
let touchFadeTimer: ReturnType<typeof setTimeout> | null = null

function clearTouchFadeTimer(): void {
  if (touchFadeTimer !== null) {
    clearTimeout(touchFadeTimer)
    touchFadeTimer = null
  }
}

function measureHeroHeight(): void {
  const el = heroSectionRef.value
  if (!el) {
    return
  }
  const rectHeight = Math.ceil(el.getBoundingClientRect().height)
  heroHeight.value = rectHeight > 0 ? rectHeight : window.innerHeight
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

onMounted(() => {
  heroHeight.value = window.innerHeight
  measureHeroHeight()

  const el = heroSectionRef.value
  if (el && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      measureHeroHeight()
    })
    resizeObserver.observe(el)
  }

  window.addEventListener('resize', measureHeroHeight)
})

onBeforeUnmount(() => {
  clearTouchFadeTimer()
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', measureHeroHeight)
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
