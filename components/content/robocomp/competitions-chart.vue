<script setup lang="ts">
import { H3Error } from 'h3'
import { Chart } from 'vue-chartjs'

import { createCompetitionsChartOptions } from '~/settings/charts/competitions.chart'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { StatsResponse } from '~/server/api/stats/index.get'
import type { Dataset } from '~/types'

const VIBRANT_CHART_COLORS = [
  '#00B8F0',
  '#FF3B30',
  '#00E676',
  '#FFB300',
  '#8B5CF6',
  '#FF2E93',
  '#00E5FF',
  '#FF6D00',
  '#AEEA00',
  '#E040FB'
]

function parseRgbChannels(rawColor: string): [number, number, number] | null {
  const trimmed = rawColor.trim()
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed)
  if (hexMatch) {
    const hex = hexMatch[1]
    if (hex.length === 3) {
      return [parseInt(hex[0] + hex[0], 16), parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16)]
    }
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
  }

  const rgbMatch = /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/i.exec(trimmed)
  if (rgbMatch) {
    return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])]
  }

  return null
}

function saturateColor(rawColor: string | undefined, index: number): string {
  const fallback = VIBRANT_CHART_COLORS[index % VIBRANT_CHART_COLORS.length]
  if (!rawColor) {
    return fallback
  }

  const channels = parseRgbChannels(rawColor)
  if (!channels) {
    return rawColor
  }

  const r = channels[0] / 255
  const g = channels[1] / 255
  const b = channels[2] / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const delta = max - min

  if (delta === 0) {
    return fallback
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min)
  if (s < 0.08) {
    return fallback
  }

  let h = 0
  if (max === r) {
    h = (g - b) / delta + (g < b ? 6 : 0)
  } else if (max === g) {
    h = (b - r) / delta + 2
  } else {
    h = (r - g) / delta + 4
  }
  h /= 6

  const boostedSaturation = Math.min(1, Math.max(0.88, s * 1.35))
  const balancedLightness = Math.min(0.56, Math.max(0.46, l))

  return `hsl(${Math.round(h * 360)}, ${Math.round(boostedSaturation * 100)}%, ${Math.round(balancedLightness * 100)}%)`
}

const props = defineProps<{
  year?: string | number
}>()

const $route = useRoute()
const { locale, t } = useLocale()

const effectiveYear = computed(() =>
  props.year
    ? String(props.year)
    : $route.path.startsWith('/archive')
      ? $route.path.split('/')[2]
      : String(new Date().getFullYear())
)

const chartQuery = computed(() => ({
  types: ['competitions'],
  year: effectiveYear.value
}))

const {
  data: statsResponse,
  status,
  refresh
} = useLazyFetch<StatsResponse | H3Error>('/api/stats', {
  query: chartQuery,
  watch: [effectiveYear]
})

const chartData = computed(() => {
  const value = statsResponse.value
  if (!value || value instanceof H3Error || !('data' in value)) {
    return {
      labels: [] as string[],
      datasets: [] as Dataset[]
    }
  }

  const competitions = value.data?.competitions || []
  const labels = competitions.map((result) => result.competition)
  const dataset = {
    data: competitions.map((result) => Number(result.count)),
    backgroundColor: competitions.map((result, index) => saturateColor(result.color, index)),
    borderWidth: 0,
    hoverBorderWidth: 0,
    borderColor: 'transparent'
  }

  return {
    labels,
    datasets: labels.length > 0 ? ([dataset] as unknown as Dataset[]) : []
  }
})

const chartOptions = computed(() => createCompetitionsChartOptions(locale.value))
const chartKey = computed(() => `${effectiveYear.value}-${locale.value}-${chartData.value.labels.length}`)

onMounted(() => {
  const interval = setInterval(() => {
    refresh()
  }, 60 * 1000)

  onBeforeUnmount(() => {
    clearInterval(interval)
  })
})
</script>

<template>
  <div class="font-oxanium">
    <p v-if="status === 'pending'" class="text-center text-robocomp-light-2 font-oxanium">
      {{ t(UI_TRANSLATIONS.widgets.loading) }}
    </p>

    <div v-if="chartData.labels.length > 0" :key="chartKey" class="h-[18rem] sm:h-[22rem] px-4">
      <lazy-client-only>
        <!-- @vue-expect-error: VueChartJs is not typed properly -->
        <Chart :id="chartKey" :options="chartOptions" :data="chartData" type="doughnut" />
      </lazy-client-only>
    </div>
  </div>
</template>
