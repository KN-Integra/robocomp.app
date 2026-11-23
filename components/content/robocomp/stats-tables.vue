<script setup lang="ts">
import { FwbTable, FwbTableHead, FwbTableBody, FwbTableHeadCell, FwbTableCell, FwbTableRow } from 'flowbite-vue'

import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { StatsResponse } from '~/server/api/stats/index.get'

const { dateLocale, t } = useLocale()
const $route = useRoute()
const year = computed(() => ($route.path.startsWith('/archive') ? $route.path.split('/')[2] : new Date().getFullYear()))

const { data: stats } = useLazyFetch<StatsResponse>('/api/stats', {
  query: {
    types: ['total', 'average'],
    year: year.value
  }
})
</script>

<template>
  <section>
    <lazy-client-only v-if="stats">
      <fwb-table v-if="stats.data.total" class="flowbite-table w-full not-prose mt-4 sm:mt-8">
        <fwb-table-head>
          <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.totalTeams) }}</fwb-table-head-cell>
          <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.totalParticipants) }}</fwb-table-head-cell>
          <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.totalRobots) }}</fwb-table-head-cell>
        </fwb-table-head>

        <fwb-table-body>
          <fwb-table-row>
            <fwb-table-cell>{{ stats.data.total.total_teams }}</fwb-table-cell>
            <fwb-table-cell>{{ stats.data.total.total_members_count || 0 }}</fwb-table-cell>
            <fwb-table-cell>{{ stats.data.total.total_robots_count || 0 }}</fwb-table-cell>
          </fwb-table-row>
        </fwb-table-body>
      </fwb-table>

      <fwb-table v-if="stats.data.average" class="flowbite-table w-full not-prose mt-4">
        <fwb-table-head>
          <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.avgParticipants) }}</fwb-table-head-cell>
          <fwb-table-head-cell>{{ t(UI_TRANSLATIONS.widgets.stats.avgRobots) }}</fwb-table-head-cell>
        </fwb-table-head>

        <fwb-table-body>
          <fwb-table-row>
            <fwb-table-cell>
              {{ Number(stats.data.average.avg_members_count).toLocaleString(dateLocale) }}
            </fwb-table-cell>
            <fwb-table-cell>
              {{ Number(stats.data.average.avg_robots_count).toLocaleString(dateLocale) }}
            </fwb-table-cell>
          </fwb-table-row>
        </fwb-table-body>
      </fwb-table>
    </lazy-client-only>
  </section>
</template>
