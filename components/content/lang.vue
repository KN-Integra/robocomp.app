<script setup lang="ts">
import { pickLocalizedText } from '~/helpers/i18n'

defineOptions({
  name: 'ContentLang'
})

const props = defineProps<{
  pl?: string | boolean
  en?: string | boolean
}>()

const slots = useSlots()
const { locale } = useLocale()

const isInlineText = computed(
  () => (typeof props.pl === 'string' && props.pl.length > 0) || (typeof props.en === 'string' && props.en.length > 0)
)

const inlineText = computed(() =>
  pickLocalizedText(
    {
      pl: typeof props.pl === 'string' ? props.pl : undefined,
      en: typeof props.en === 'string' ? props.en : undefined
    },
    locale.value
  )
)

const isPolishOnly = computed(() => (props.pl === true || props.pl === '') && !props.en && props.en !== '')
const isEnglishOnly = computed(() => (props.en === true || props.en === '') && !props.pl && props.pl !== '')

const showDefaultSlot = computed(
  () => (isPolishOnly.value && locale.value === 'pl') || (isEnglishOnly.value && locale.value === 'en')
)
</script>

<template>
  <template v-if="isInlineText">{{ inlineText }}</template>
  <template v-else-if="slots.pl || slots.en">
    <slot v-if="locale === 'en' && slots.en" name="en"></slot>
    <slot v-else-if="locale === 'pl' && slots.pl" name="pl"></slot>
    <slot v-else-if="slots.pl" name="pl"></slot>
    <slot v-else-if="slots.en" name="en"></slot>
  </template>
  <template v-else-if="showDefaultSlot">
    <slot></slot>
  </template>
</template>
