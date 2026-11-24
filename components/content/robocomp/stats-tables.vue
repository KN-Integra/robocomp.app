<script setup lang="ts">
import { FwbTable, FwbTableHead, FwbTableBody, FwbTableHeadCell, FwbTableCell, FwbTableRow } from 'flowbite-vue'
import { H3Error } from 'h3'

import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { StatsResponse } from '~/server/api/stats/index.get'

const props = defineProps<{
  year?: string | number
}>()

const { dateLocale, t } = useLocale()
const $route = useRoute()

const effectiveYear = computed(() =>
  props.year
    ? String(props.year)
    : $route.path.startsWith('/archive')
      ? $route.path.split('/')[2]
      : String(new Date().getFullYear())
)

const statsQuery = computed(() => ({
  types: ['total', 'average'],
  year: effectiveYear.value
}))

const { data: stats, status } = useLazyFetch<StatsResponse | H3Error>('/api/stats', {
  query: statsQuery,
  watch: [effectiveYear]
})

const validStatsData = computed(() => {
  if (!stats.value || stats.value instanceof H3Error || !('data' in stats.value)) {
    return null
  }
  return stats.value.data
})
</script>

<template>
  <section>
    <lazy-client-only>
      <p v-if="status === 'pending'" class="text-center text-robocomp-light-2">
        {{ t(UI_TRANSLATIONS.widgets.loading) }}
      </p>

      <template v-else-if="validStatsData && (validStatsData.total || validStatsData.average)">
        <fwb-table v-if="validStatsData.total" class="flowbite-table w-full not-prose mt-4 sm:mt-8">
          <fwb-table-head>
            <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.totalTeams) }}</fwb-table-head-cell>
            <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.totalParticipants) }}</fwb-table-head-cell>
            <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.totalRobots) }}</fwb-table-head-cell>
          </fwb-table-head>

          <fwb-table-body>
            <fwb-table-row>
              <fwb-table-cell>{{ validStatsData.total.total_teams }}</fwb-table-cell>
              <fwb-table-cell>{{ validStatsData.total.total_members_count || 0 }}</fwb-table-cell>
              <fwb-table-cell>{{ validStatsData.total.total_robots_count || 0 }}</fwb-table-cell>
            </fwb-table-row>
          </fwb-table-body>
        </fwb-table>

        <fwb-table v-if="validStatsData.average" class="flowbite-table w-full not-prose mt-4">
          <fwb-table-head>
            <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.avgParticipants) }}</fwb-table-head-cell>
            <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.avgRobots) }}</fwb-table-head-cell>
          </fwb-table-head>

          <fwb-table-body>
            <fwb-table-row>
              <fwb-table-cell>
                {{ Number(validStatsData.average.avg_members_count).toLocaleString(dateLocale) }}
              </fwb-table-cell>
              <fwb-table-cell>
                {{ Number(validStatsData.average.avg_robots_count).toLocaleString(dateLocale) }}
              </fwb-table-cell>
            </fwb-table-row>
          </fwb-table-body>
        </fwb-table>
      </template>

      <p v-else-if="status === 'error' || status === 'success'" class="text-center text-sm text-robocomp-light-2 mt-4">
        {{ t(UI_TRANSLATIONS.about.statsUnavailable) }}
      </p>
    </lazy-client-only>
  </section>
</template>
