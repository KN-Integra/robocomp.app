<script setup lang="ts">
import { pickLocalizedText } from '~/helpers/i18n'

defineOptions({
  name: 'OrganizerCard'
})

const props = defineProps<{
  name: string
  titlePl: string
  titleEn?: string
  photoUrl?: string | null
}>()

const { locale } = useLocale()
const imageLoadFailed = ref(false)

watch(
  () => props.photoUrl,
  () => {
    imageLoadFailed.value = false
  }
)

const resolvedTitle = computed(() =>
  pickLocalizedText(
    {
      pl: props.titlePl,
      en: props.titleEn
    },
    locale.value
  )
)

const altText = computed(() => (resolvedTitle.value ? `${props.name} — ${resolvedTitle.value}` : props.name))
const showPhoto = computed(() => Boolean(props.photoUrl) && !imageLoadFailed.value)
</script>

<template>
  <article
    class="organizer-card w-[220px] sm:w-[250px] shrink-0 flex flex-col items-center bg-transparent border border-robocomp-blue/50 p-5 gap-4 rounded-sm"
  >
    <div class="organizer-photo-slot relative w-full aspect-[3/4] rounded-sm">
      <div
        class="organizer-photo-frame relative w-full h-full overflow-hidden rounded-sm bg-robocomp-dark-1/80 flex items-center justify-center"
      >
        <img
          v-if="showPhoto"
          :src="props.photoUrl || undefined"
          :alt="altText"
          loading="eager"
          decoding="async"
          draggable="false"
          class="w-full h-full object-cover object-top select-none"
          @error="imageLoadFailed = true"
        />
        <svg
          v-else
          viewBox="0 0 64 64"
          fill="currentColor"
          aria-hidden="true"
          class="w-1/2 h-1/2 text-robocomp-blue/40"
        >
          <path
            d="M32 32a12 12 0 1 0 0-24 12 12 0 0 0 0 24zm0 6c-11.046 0-20 6.268-20 14v4h40v-4c0-7.732-8.954-14-20-14z"
          />
        </svg>
      </div>
    </div>

    <div class="flex flex-col items-center text-center gap-1.5 w-full">
      <span class="organizer-card-name font-oxanium text-lg sm:text-xl font-bold text-robocomp-blue leading-snug">
        {{ props.name }}
      </span>
      <span class="organizer-card-title font-oxanium text-sm sm:text-base font-medium text-robocomp-blue leading-snug">
        <lang :pl="props.titlePl" :en="props.titleEn" />
      </span>
    </div>
  </article>
</template>

<style>
.organizer-card,
.organizer-photo-slot,
.organizer-photo-frame,
.organizer-photo-frame img {
  transition: none !important;
}

.organizer-photo-slot::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow:
    0 0 18px rgb(var(--robocomp-white) / 65%),
    0 0 36px rgb(var(--robocomp-white) / 30%);
  opacity: 0;
  will-change: opacity;
  transition: opacity 0.25s ease !important;
}

.organizer-photo-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-color: rgb(var(--robocomp-white) / 8%);
  opacity: 0;
  will-change: opacity;
  transition: opacity 0.25s ease !important;
}

.organizer-photo-slot:hover::after,
.organizer-photo-slot:hover .organizer-photo-frame::after {
  opacity: 1;
}

.organizer-card-name,
.organizer-card-title {
  color: rgb(var(--robocomp-blue));
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .organizer-photo-slot::after,
  .organizer-photo-frame::after {
    transition: none !important;
  }
}
</style>
