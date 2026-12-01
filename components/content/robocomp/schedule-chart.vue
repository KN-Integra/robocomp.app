<script setup lang="ts">
import { H3Error } from 'h3'
import { Chart } from 'vue-chartjs'

import prepareDataForSchedule from '~/helpers/prepareDataForSchedule'
import { createScheduleChartOptions } from '~/settings/charts/schedule.chart'

import type { Schedule, ScheduleResponse } from '~/server/api/schedule/index.get'
import type { Dataset } from '~/types'

const { locale } = useLocale()

const key = ref((Math.random() * 10).toString())
const interval = ref<ReturnType<typeof setInterval> | null>(null)

const $props = defineProps<{
  scheduleName: 'robots' | 'events'
  chartLabels?: string[]
  chartDatasets?: Dataset[]
  chartConfig?: Record<string, unknown>
}>()

const rawSchedule = ref<Schedule[] | null>(null)
const rawScheduleTypes = ref<string[]>([])

const chartData = ref({
  labels: [] as string[],
  datasets: [] as Dataset[]
})

const chartOptions = ref(createScheduleChartOptions(locale.value))

function applyScheduleData(): void {
  const nextOptions = createScheduleChartOptions(locale.value)

  if ($props.chartLabels && $props.chartDatasets && $props.chartConfig) {
    chartData.value.labels = $props.chartLabels
    nextOptions.plugins.annotation.annotations = $props.chartConfig.annotations as Record<string, unknown>
    nextOptions.scales.y.min = $props.chartConfig.yMin as number
    nextOptions.scales.y.max = $props.chartConfig.yMax as number
    chartData.value.datasets = $props.chartDatasets
    chartOptions.value = nextOptions
    key.value = (Math.random() * 10).toString()
    return
  }

  if (!rawSchedule.value) {
    return
  }

  const data = prepareDataForSchedule(
    $props.scheduleName,
    rawSchedule.value,
    rawScheduleTypes.value.filter((s) => s !== 'organizational'),
    locale.value
  )

  chartData.value.labels = data.labels
  nextOptions.plugins.annotation.annotations = data.annotations
  nextOptions.scales.y.min = data.eventStartDate
  nextOptions.scales.y.max = data.eventEndDate
  chartData.value.datasets = data.datasets as unknown as Dataset[]
  chartOptions.value = nextOptions

  key.value = (Math.random() * 10).toString()
}

useLazyAsyncData(`${$props.scheduleName}-schedule`, async () => {
  if (import.meta.server) {
    return null
  }

  if ($props.chartLabels && $props.chartDatasets && $props.chartConfig) {
    applyScheduleData()
    return null
  }

  const response = await $fetch('/api/schedule')

  if (response instanceof H3Error || !response.data) {
    return null
  }

  const { results: schedule, scheduleTypes } = (response as ScheduleResponse).data
  rawSchedule.value = schedule
  rawScheduleTypes.value = scheduleTypes
  applyScheduleData()
})

watch(locale, () => {
  applyScheduleData()
})

onMounted(() => {
  if (import.meta.server) {
    return
  }

  if (!$props.scheduleName) {
    return
  }

  if (interval.value) {
    clearInterval(interval.value)
  }

  if ($props.chartLabels && $props.chartDatasets && $props.chartConfig) {
    return
  }

  interval.value = setInterval(
    () => {
      refreshNuxtData(`${$props.scheduleName}-schedule`)
    },
    5 * 60 * 1000
  )
})

onUnmounted(() => {
  if (interval.value) {
    clearInterval(interval.value)
  }
})
</script>

<template>
  <div :key="key" class="h-[calc(100vh_-_20rem)] md:h-[calc(100vh_-_22rem)] px-4 dark:bg-white rounded-lg">
    <lazy-client-only>
      <!-- @vue-expect-error: VueChartJs is not typed properly -->
      <Chart :id="key" :options="chartOptions" :data="chartData" type="bar" />
    </lazy-client-only>
  </div>
</template>
