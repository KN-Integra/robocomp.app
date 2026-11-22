<script setup lang="ts">
import { SpeedInsights } from '@vercel/speed-insights/nuxt'
import { initFlowbite } from 'flowbite'

import { DEFAULT_DISPLAY_PREFERENCES, buildDisplayCss } from '@/helpers/displayPreferences'
import { DEFAULT_PALETTE, buildPaletteCss } from '@/helpers/palette'
import { useUserStore } from '~/store/user.store'

import type { DisplayPreferences } from '@/helpers/displayPreferences'
import type { SitePalette } from '@/helpers/palette'

const runtimeConfig = useRuntimeConfig()
const { $pwa } = useNuxtApp()

const $route = useRoute()

const userStore = useUserStore()
const displayPreferences = useState<DisplayPreferences>('robocomp-display', () => DEFAULT_DISPLAY_PREFERENCES)
const palette = useState<SitePalette>('robocomp-palette', () => DEFAULT_PALETTE)

useHead(() => ({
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
}))

onMounted(async () => {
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
