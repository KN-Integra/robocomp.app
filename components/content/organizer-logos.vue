<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

defineOptions({
  name: 'OrganizerLogos'
})

interface OrganizerLogoItem {
  id: string
  logo: string
  url: string
  label: string
}

const { t } = useLocale()

const organizerLogos: readonly OrganizerLogoItem[] = [
  {
    id: 'integra',
    logo: '/logo/integra.png',
    url: 'https://integra.agh.edu.pl/',
    label: 'Koło Naukowe INTEGRA'
  },
  {
    id: 'agh',
    logo: '/logo/agh.jpg',
    url: 'https://www.agh.edu.pl/',
    label: 'Akademia Górniczo-Hutnicza'
  },
  {
    id: 'kair',
    logo: '/logo/kair.jpg',
    url: 'https://kair.agh.edu.pl/',
    label: 'Katedra Automatyki i Robotyki'
  },
  {
    id: 'weaiib',
    logo: '/logo/weaiib.jpg',
    url: 'https://www.eaiib.agh.edu.pl/',
    label: 'Wydział EAIiIB AGH'
  }
]
</script>

<template>
  <div
    class="about-wide-block not-prose organizer-logos-grid"
    role="group"
    :aria-label="t(UI_TRANSLATIONS.home.organizerLogos.ariaLabel)"
  >
    <NuxtLink
      v-for="item in organizerLogos"
      :key="item.id"
      :to="item.url"
      target="_blank"
      rel="noopener noreferrer"
      class="organizer-logo-link"
    >
      <span class="organizer-logo-tile linked-image-white">
        <img :src="item.logo" :alt="item.label" loading="lazy" class="organizer-logo-img" />
      </span>
      <span class="organizer-logo-caption">{{ item.label }}</span>
    </NuxtLink>
  </div>
</template>
