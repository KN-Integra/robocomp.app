<template>
  <div
    class="hero-countdown flex flex-col items-start gap-1.5 select-none"
    :class="pulseClass"
    role="timer"
    aria-live="off"
    :aria-label="t(UI_TRANSLATIONS.hero.countdownAria)"
  >
    <span class="font-oxanium uppercase tracking-[0.2em] text-xs leading-none text-robocomp-light-2">
      {{ t(UI_TRANSLATIONS.hero.untilEvent) }}
    </span>

    <div class="hero-countdown-digits flex items-start gap-1.5 sm:gap-2">
      <template v-for="(segment, index) in segments" :key="segment.key">
        <span
          v-if="index > 0"
          class="hero-countdown-colon font-orbitron text-xl sm:text-2xl font-bold leading-none text-robocomp-blue pt-0.5"
          aria-hidden="true"
        >
          :
        </span>

        <div class="flex flex-col items-center">
          <span
            class="hero-countdown-value font-orbitron tabular-nums text-2xl sm:text-3xl font-bold leading-none text-robocomp-white min-w-[2ch] text-center"
            :class="segment.key === 'seconds' ? 'hero-countdown-seconds' : ''"
          >
            {{ segment.value }}
          </span>
          <span class="font-oxanium uppercase tracking-[0.16em] text-[10px] leading-none text-robocomp-light-2/80 mt-1">
            {{ segment.label }}
          </span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { calculateCountdownParts } from '~/helpers/calculateCountdown'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { CountdownParts } from '~/helpers/calculateCountdown'

interface CountdownSegment {
  key: 'days' | 'hours' | 'minutes' | 'seconds'
  value: string
  label: string
}

const { t } = useLocale()
const runtimeConfig = useRuntimeConfig()

const eventDate = computed(() => {
  const raw = runtimeConfig.public.EVENT_DATE
  if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) {
    return new Date(Number(raw.trim()))
  }
  return new Date(raw)
})

const parts = ref<CountdownParts>({
  days: '00',
  hours: '00',
  minutes: '00',
  seconds: '00',
  isExpired: false
})

const pulsePhase = ref<'a' | 'b' | null>(null)
let intervalId: ReturnType<typeof setInterval> | null = null

const pulseClass = computed(() => {
  if (pulsePhase.value === 'a') {
    return 'is-pulse-a'
  }
  if (pulsePhase.value === 'b') {
    return 'is-pulse-b'
  }
  return ''
})

const segments = computed<CountdownSegment[]>(() => [
  { key: 'days', value: parts.value.days, label: t(UI_TRANSLATIONS.hero.days) },
  { key: 'hours', value: parts.value.hours, label: t(UI_TRANSLATIONS.hero.hours) },
  { key: 'minutes', value: parts.value.minutes, label: t(UI_TRANSLATIONS.hero.minutes) },
  { key: 'seconds', value: parts.value.seconds, label: t(UI_TRANSLATIONS.hero.seconds) }
])

function updateCountdown(triggerPulse: boolean): void {
  parts.value = calculateCountdownParts(eventDate.value, new Date())
  if (triggerPulse) {
    pulsePhase.value = pulsePhase.value === 'a' ? 'b' : 'a'
  }
}

onMounted(() => {
  updateCountdown(true)
  intervalId = setInterval(() => {
    updateCountdown(true)
  }, 1000)
})

onBeforeUnmount(() => {
  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }
})
</script>

<style>
.hero-countdown,
.hero-countdown * {
  transition: none !important;
}

.hero-countdown-value {
  text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
}

.hero-countdown-seconds {
  transform-origin: center;
  will-change: transform;
}

.hero-countdown-colon {
  opacity: 0.72;
  transform-origin: center;
  text-shadow: 0 0 6px rgb(var(--robocomp-blue) / 30%);
  will-change: transform, opacity;
}

.hero-countdown.is-pulse-a .hero-countdown-value {
  animation: hero-countdown-glow-a 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-countdown.is-pulse-b .hero-countdown-value {
  animation: hero-countdown-glow-b 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-countdown.is-pulse-a .hero-countdown-seconds {
  animation: hero-countdown-seconds-a 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-countdown.is-pulse-b .hero-countdown-seconds {
  animation: hero-countdown-seconds-b 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-countdown.is-pulse-a .hero-countdown-colon {
  animation: hero-countdown-colon-a 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-countdown.is-pulse-b .hero-countdown-colon {
  animation: hero-countdown-colon-b 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes hero-countdown-glow-a {
  0% {
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
  }

  16% {
    text-shadow:
      0 0 12px rgb(var(--robocomp-blue) / 72%),
      0 0 24px rgb(var(--robocomp-blue) / 35%);
  }

  100% {
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
  }
}

@keyframes hero-countdown-glow-b {
  0% {
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
  }

  16% {
    text-shadow:
      0 0 12px rgb(var(--robocomp-blue) / 72%),
      0 0 24px rgb(var(--robocomp-blue) / 35%);
  }

  100% {
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
  }
}

@keyframes hero-countdown-seconds-a {
  0% {
    transform: scale(1);
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 25%);
  }

  15% {
    transform: scale(1.07);
    text-shadow:
      0 0 14px rgb(var(--robocomp-blue) / 95%),
      0 0 28px rgb(var(--robocomp-blue) / 55%);
  }

  100% {
    transform: scale(1);
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
  }
}

@keyframes hero-countdown-seconds-b {
  0% {
    transform: scale(1);
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 25%);
  }

  15% {
    transform: scale(1.07);
    text-shadow:
      0 0 14px rgb(var(--robocomp-blue) / 95%),
      0 0 28px rgb(var(--robocomp-blue) / 55%);
  }

  100% {
    transform: scale(1);
    text-shadow: 0 0 8px rgb(var(--robocomp-blue) / 22%);
  }
}

@keyframes hero-countdown-colon-a {
  0% {
    opacity: 0.72;
    transform: scale(1);
    text-shadow: 0 0 6px rgb(var(--robocomp-blue) / 30%);
  }

  18% {
    opacity: 1;
    transform: scale(1.1);
    text-shadow:
      0 0 12px rgb(var(--robocomp-blue) / 95%),
      0 0 22px rgb(var(--robocomp-blue) / 50%);
  }

  100% {
    opacity: 0.72;
    transform: scale(1);
    text-shadow: 0 0 6px rgb(var(--robocomp-blue) / 30%);
  }
}

@keyframes hero-countdown-colon-b {
  0% {
    opacity: 0.72;
    transform: scale(1);
    text-shadow: 0 0 6px rgb(var(--robocomp-blue) / 30%);
  }

  18% {
    opacity: 1;
    transform: scale(1.1);
    text-shadow:
      0 0 12px rgb(var(--robocomp-blue) / 95%),
      0 0 22px rgb(var(--robocomp-blue) / 50%);
  }

  100% {
    opacity: 0.72;
    transform: scale(1);
    text-shadow: 0 0 6px rgb(var(--robocomp-blue) / 30%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-countdown.is-pulse-a .hero-countdown-value,
  .hero-countdown.is-pulse-b .hero-countdown-value,
  .hero-countdown.is-pulse-a .hero-countdown-seconds,
  .hero-countdown.is-pulse-b .hero-countdown-seconds,
  .hero-countdown.is-pulse-a .hero-countdown-colon,
  .hero-countdown.is-pulse-b .hero-countdown-colon {
    animation: none !important;
  }
}
</style>
