<script setup lang="ts">
import { pickLocalizedText } from '~/helpers/i18n'

defineOptions({
  name: 'AboutFeatureRow'
})

const props = defineProps<{
  imageSrc: string
  imageAltPl?: string
  imageAltEn?: string
  imagePosition?: 'left' | 'right'
}>()

const slots = useSlots()
const { locale } = useLocale()

const isImageLeft = computed(() => props.imagePosition === 'left')

const resolvedAlt = computed(() =>
  pickLocalizedText(
    {
      pl: props.imageAltPl,
      en: props.imageAltEn
    },
    locale.value
  )
)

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
  <div class="about-wide-block not-prose grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center my-8">
    <div
      class="about-feature-text order-1 md:col-span-7 text-robocomp-light-1 text-base md:text-lg leading-relaxed text-justify md:text-left"
      :class="isImageLeft ? 'md:order-2' : 'md:order-1'"
    >
      <slot v-if="activeSlotName === 'pl'" name="pl"></slot>
      <slot v-else-if="activeSlotName === 'en'" name="en"></slot>
      <slot v-else></slot>
    </div>

    <div class="order-2 md:col-span-5" :class="isImageLeft ? 'md:order-1' : 'md:order-2'">
      <img
        :src="props.imageSrc"
        :alt="resolvedAlt"
        loading="lazy"
        class="w-full aspect-[4/3] object-cover object-top rounded-sm border border-robocomp-blue/35 shadow-lg"
      />
    </div>
  </div>
</template>

<style>
.about-feature-text p {
  margin: 0;
}

.about-feature-text p + p {
  margin-top: 1rem;
}

.about-feature-text strong {
  color: rgb(var(--robocomp-white));
  font-weight: 600;
}
</style>
