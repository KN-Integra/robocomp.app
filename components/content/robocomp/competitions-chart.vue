<script setup lang="ts">
import { H3Error } from 'h3'
import { Chart } from 'vue-chartjs'

import { createCompetitionsChartOptions } from '~/settings/charts/competitions.chart'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { StatsResponse } from '~/server/api/stats/index.get'
import type { Dataset } from '~/types'

const props = defineProps<{
  year?: string | number
}>()

const $route = useRoute()
const { locale, t } = useLocale()

const effectiveYear = computed(() =>
  props.year ? String(props.year) : String($route.params.year || new Date().getFullYear())
)

const key = ref((Math.random() * 10).toString())

const chartData = ref({
  labels: [] as string[],
  datasets: [] as Dataset[]
})

const chartOptions = computed(() => createCompetitionsChartOptions(locale.value))
const chartKey = computed(() => `${key.value}-${locale.value}`)

const { status } = useLazyAsyncData(
  'competitions-chart',
  async () => {
    if (import.meta.server) {
      return null
    }

    try {
      const response = await $fetch<StatsResponse>('/api/stats', {
        query: {
          types: ['competitions'],
          year: effectiveYear.value
        }
      })

      if (response instanceof H3Error || !response.data) {
        chartData.value.labels = []
        chartData.value.datasets = []
        return null
      }

      const {
        data: { competitions }
      } = response

      const labels = competitions?.map((result) => result.competition) || []
      const datasets = {
        data: competitions?.map((result) => Number(result.count)) || [],
        backgroundColor: competitions?.map((result) => result.color || '#000000') || []
      }

      chartData.value.labels = labels
      chartData.value.datasets = labels.length > 0 ? [datasets as unknown as Dataset] : []

      key.value = `${effectiveYear.value}-${Math.random() * 10}`
      return response
    } catch {
      chartData.value.labels = []
      chartData.value.datasets = []
      return null
    }
  },
  { watch: [effectiveYear] }
)

onBeforeMount(() => {
  const interval = setInterval(() => {
    refreshNuxtData('competitions-chart')
  }, 60 * 1000)

  onBeforeUnmount(() => {
    clearInterval(interval)
  })
})
</script>

<template>
  <div>
    <span v-if="status === 'pending'">{{ t(UI_TRANSLATIONS.widgets.loading) }}</span>

    <div v-if="chartData.labels.length > 0" :key="chartKey" class="h-[15rem] sm:h-[calc(100vh_-_35.5rem)] px-4">
      <lazy-client-only>
        <!-- @vue-expect-error: VueChartJs is not typed properly -->
        <Chart :id="chartKey" :options="chartOptions" :data="chartData" type="doughnut" />
      </lazy-client-only>
    </div>
  </div>
</template>
