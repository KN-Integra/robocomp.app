<script setup lang="ts">
import { SpeedInsights } from '@vercel/speed-insights/nuxt'
import { initFlowbite } from 'flowbite'

import { DEFAULT_DISPLAY_PREFERENCES, buildDisplayCss } from '@/helpers/displayPreferences'
import { normalizeLocale } from '@/helpers/i18n'
import { DEFAULT_PALETTE, buildPaletteCss } from '@/helpers/palette'
import { UI_TRANSLATIONS } from '@/settings/i18n'
import { useUserStore } from '~/store/user.store'

import type { DisplayPreferences } from '@/helpers/displayPreferences'
import type { SitePalette } from '@/helpers/palette'

const runtimeConfig = useRuntimeConfig()
const { $pwa } = useNuxtApp()

const $route = useRoute()

const userStore = useUserStore()
const displayPreferences = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)
const palette = useState<SitePalette>('robocomp-palette', () => DEFAULT_PALETTE)
const { locale, setLocale, syncClientLocale, t } = useLocale()

useHead(() => {
  const siteName = t(UI_TRANSLATIONS.meta.siteName)
  const siteDescription = t(UI_TRANSLATIONS.meta.siteDescription)

  return {
    htmlAttrs: {
      lang: locale.value
    },
    meta: [
      {
        name: 'description',
        content: siteDescription
      },
      {
        property: 'og:locale',
        content: locale.value === 'en' ? 'en_US' : 'pl_PL'
      },
      {
        property: 'og:description',
        content: siteDescription
      },
      {
        property: 'og:site_name',
        content: siteName
      },
      {
        name: 'twitter:title',
        content: siteName
      },
      {
        name: 'twitter:description',
        content: siteDescription
      }
    ],
    link: [
      {
        rel: 'canonical',
        href: 'https://www.robocomp.info' + $route.path
      }
    ],
    style: [
      {
        id: 'robocomp-palette',
        textContent: buildPaletteCss(palette.value)
      },
      {
        id: 'robocomp-display',
        textContent: buildDisplayCss(displayPreferences.value)
      }
    ]
  }
})

watch(
  () => $route.query.lang,
  (nextQuery) => {
    const next = normalizeLocale(nextQuery)
    if (next) {
      setLocale(next)
    }
  }
)

onMounted(async () => {
  syncClientLocale()

  if (!$pwa) {
    return
  }

  if ($pwa.offlineReady) {
    alert('App is ready to work offline')
  }

  if ($pwa.isInstalled) {
    // alert('App is installed')

    if ($pwa.needRefresh) {
      alert('App has update available')

      await $pwa.updateServiceWorker()
      await $pwa.install()
    }
  } else {
    $pwa.showInstallPrompt = true
    $pwa.install()
  }

  // $pwa.update()
})

onBeforeMount(() => {
  userStore.INTEGRA_API_URL = runtimeConfig.public.INTEGRA_API_URL

  initFlowbite()
})
</script>

<template>
  <div>
    <SpeedInsights />
    <VitePwaManifest />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
