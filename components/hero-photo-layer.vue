<template>
  <div
    v-if="photoSrc && photoRect"
    class="hero-photo-layer pointer-events-none absolute top-0 left-0 z-[5]"
    :style="layerStyle"
    aria-hidden="true"
  >
    <div class="hero-photo-frame w-full h-full overflow-hidden" :style="frameStyle">
      <img :src="photoSrc" alt="" class="w-full h-full object-cover select-none block" decoding="async" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HeroPhotoWindowRect } from '~/helpers/heroHexGrid'

const FEATHER_BLEED_RATIO = 0.16

const props = defineProps<{
  photoSrc: string | null
  photoRect: HeroPhotoWindowRect | null
  visible: boolean
  fadeDurationMs: number
}>()

const layerStyle = computed<Record<string, string>>(() => {
  if (!props.photoRect) {
    return {}
  }
  const bleedX = Math.round(props.photoRect.width * FEATHER_BLEED_RATIO)
  const bleedY = Math.round(props.photoRect.height * FEATHER_BLEED_RATIO)
  return {
    left: `${props.photoRect.x - bleedX}px`,
    top: `${props.photoRect.y - bleedY}px`,
    width: `${props.photoRect.width + bleedX * 2}px`,
    height: `${props.photoRect.height + bleedY * 2}px`
  }
})

const frameStyle = computed<Record<string, string>>(() => ({
  'opacity': props.visible ? '1' : '0',
  '--hero-photo-fade-ms': `${Math.max(0, Math.round(props.fadeDurationMs))}ms`
}))
</script>

<style>
.hero-photo-layer,
.hero-photo-layer * {
  transition: none !important;
}

.hero-photo-frame {
  /* stylelint-disable-next-line property-no-vendor-prefix */
  -webkit-mask-image:
    linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, black 11%, black 89%, transparent 100%);
  /* stylelint-disable-next-line property-no-vendor-prefix */
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, black 11%, black 89%, transparent 100%);
  mask-composite: intersect;
  transition: opacity var(--hero-photo-fade-ms, 320ms) ease-in-out !important;
}

@media (prefers-reduced-motion: reduce) {
  .hero-photo-frame {
    transition: none !important;
  }
}
</style>
