<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'ContentSocialLinks'
})

const props = defineProps<{
  facebook?: string
  instagram?: string
  linkedin?: string
  website?: string
  showLinkedinPlaceholder?: boolean
}>()

const { t } = useLocale()

interface SocialItem {
  key: string
  label: string
  icon: string
  href?: string
  placeholder?: boolean
}

const items = computed<SocialItem[]>(() => {
  const fb: SocialItem | null = props.facebook
    ? { key: 'facebook', label: 'Facebook', icon: 'fa-brands fa-square-facebook', href: props.facebook }
    : null
  const ig: SocialItem | null = props.instagram
    ? { key: 'instagram', label: 'Instagram', icon: 'fa-brands fa-instagram', href: props.instagram }
    : null
  const li: SocialItem | null = props.linkedin
    ? { key: 'linkedin', label: 'LinkedIn', icon: 'fa-brands fa-linkedin', href: props.linkedin }
    : props.showLinkedinPlaceholder
      ? { key: 'linkedin', label: 'LinkedIn', icon: 'fa-brands fa-linkedin', placeholder: true }
      : null
  const web: SocialItem | null = props.website
    ? { key: 'website', label: 'Website', icon: 'fa-solid fa-globe', href: props.website }
    : null

  const ordered = props.website ? [fb, ig, li, web] : [fb, li, ig]
  return ordered.filter((item): item is SocialItem => item !== null)
})
</script>

<template>
  <div
    v-if="items.length"
    class="not-prose w-full flex flex-wrap items-center justify-center gap-6 my-4"
    role="group"
    :aria-label="t(UI_TRANSLATIONS.about.socialAria)"
  >
    <template v-for="item in items" :key="item.key">
      <NuxtLink
        v-if="!item.placeholder && item.href"
        :to="item.href"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="item.label"
        :title="item.label"
        class="social-link-btn inline-flex items-center justify-center no-underline"
      >
        <span class="sr-only">{{ item.label }}</span>
        <lazy-client-only>
          <fa-icon :icon="item.icon" class="w-7 h-7" />
        </lazy-client-only>
      </NuxtLink>

      <!-- TODO: Uzupełnić adres LinkedIn w about.md -->
      <a
        v-else
        href="#"
        aria-disabled="true"
        :aria-label="`${item.label} (${t(UI_TRANSLATIONS.about.comingSoon)})`"
        :title="`${item.label} (${t(UI_TRANSLATIONS.about.comingSoon)})`"
        class="social-link-placeholder inline-flex items-center justify-center no-underline"
        @click.prevent
      >
        <span class="sr-only">{{ item.label }}</span>
        <lazy-client-only>
          <fa-icon :icon="item.icon" class="w-7 h-7" />
        </lazy-client-only>
      </a>
    </template>
  </div>
</template>

<style>
.social-link-btn {
  color: rgb(var(--robocomp-blue));
  transition:
    color 0.2s ease,
    filter 0.2s ease,
    transform 0.2s ease;
}

.social-link-btn:hover,
.social-link-btn:focus-visible {
  color: rgb(var(--robocomp-white));
  filter: drop-shadow(0 0 8px rgb(var(--robocomp-blue) / 65%));
  transform: scale(1.1);
}

.social-link-placeholder {
  color: rgb(var(--robocomp-blue) / 45%);
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  .social-link-btn,
  .social-link-btn:hover,
  .social-link-btn:focus-visible {
    transform: none;
    transition: none;
  }
}
</style>
