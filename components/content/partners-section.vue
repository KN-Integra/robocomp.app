<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

const $props = defineProps<{
  logoSize?: 'small' | 'medium' | 'large'
  linkType?: 'internal' | 'external'
}>()

interface IPartner {
  name: string
  logo: string
  url: string
  internalName: string
  type: 'gold' | 'silver' | 'bronze' | 'media' | 'support' | 'honorary' | 'medical' | 'cultural'
}

const { t } = useLocale()
const $route = useRoute()
const imgPathPrefix = computed(() =>
  $route.path.startsWith('/archive') ? `/archive/${$route.path.split('/')[2]}` : ''
)

function getPartnerTypeLabel(type: string): string {
  const map = UI_TRANSLATIONS.partnersSection.partnerTypes
  if (type in map) {
    return t(map[type as keyof typeof map])
  }
  return type
}

const { status, data: partners } = useAsyncData<Record<string, IPartner[]>>('partners', async () => {
  const data = await $fetch(imgPathPrefix.value + '/blog/partners/partners-list.txt')

  if (!data) {
    return {
      gold: [],
      silver: [],
      bronze: [],
      medical: [],
      media: [],
      honorary: [],
      cultural: [],
      support: []
    }
  }

  const partnerData = JSON.parse(data as string) as IPartner[]

  const mappedPartnerData = {
    gold: partnerData.filter((partner) => partner.type === 'gold'),
    silver: partnerData.filter((partner) => partner.type === 'silver'),
    bronze: partnerData.filter((partner) => partner.type === 'bronze'),
    medical: partnerData.filter((partner) => partner.type === 'medical'),
    media: partnerData.filter((partner) => partner.type === 'media'),
    honorary: partnerData.filter((partner) => partner.type === 'honorary'),
    cultural: partnerData.filter((partner) => partner.type === 'cultural'),
    support: partnerData.filter((partner) => partner.type === 'support')
  }

  for (const type in mappedPartnerData) {
    if (mappedPartnerData[type as keyof typeof mappedPartnerData].length === 0) {
      delete mappedPartnerData[type as keyof typeof mappedPartnerData]
    }
  }

  return mappedPartnerData
})

onMounted(() => {
  const interval = setInterval(async () => {
    await refreshNuxtData('partners')

    if (status.value === 'success') {
      clearInterval(interval)
    }
  }, 500)

  onBeforeUnmount(() => {
    clearInterval(interval)
  })
})
</script>

<template>
  <div
    v-if="partners"
    class="z-0 flex flex-col items-center gap-8 py-8 partners-section"
    :class="{
      'small-logo': $props.logoSize === 'small',
      'large-logo': $props.logoSize === 'large'
    }"
  >
    <div v-for="(partnerList, type) in partners" :key="type">
      <div v-if="partnerList.length" class="flex flex-col items-center gap-8">
        <div class="mt-6 primary-header">{{ getPartnerTypeLabel(String(type)) }}</div>

        <span class="inline-flex flex-wrap justify-center gap-8">
          <span v-for="partner in partnerList" :key="partner.internalName" class="flex flex-col items-center">
            <NuxtLink
              :to="partner.url"
              target="_blank"
              rel="noopener noreferrer"
              class="partner-logo"
              :style="`background-image: url('${imgPathPrefix}${partner.logo}')`"
            >
              <span class="sr-only">{{ partner.name }}</span>
            </NuxtLink>

            <span
              v-if="$props.logoSize !== 'small'"
              class="w-48 mt-2 text-xl font-bold text-center text-wrap"
              v-html="partner.name"
            ></span>
          </span>
        </span>
      </div>

      <div v-else class="-mt-8">{{ t(UI_TRANSLATIONS.partnersSection.loading) }}</div>
    </div>
  </div>
</template>
