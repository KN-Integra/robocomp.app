import { formatLocalizedTemplate, pickLocalizedText } from '~/helpers/i18n'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { Locale } from '~/helpers/i18n'

const SCALES_CONFIG = {
  x: {
    display: true,
    stacked: true,
    ticks: {
      maxRotation: 90,
      minRotation: 45
    }
  },
  y: {
    reverse: true,
    min: 0,
    max: 1,
    ticks: {
      stepSize: 30
    },
    display: true,
    type: 'time',
    time: {
      unit: 'minute',
      tooltipFormat: 'HH:mm',
      displayFormats: {
        minute: 'HH:mm'
      }
    }
  }
}

const ANNOTATIONS_CONFIG = {
  drawTime: 'afterDatasetsDraw',
  annotations: {}
}

export function createCompetitionsChartOptions(locale: Locale = 'pl') {
  return {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'right' },
      tooltip: {
        enabled: true,
        callbacks: {
          label: (ctx: { formattedValue: string }) =>
            ` ${formatLocalizedTemplate(pickLocalizedText(UI_TRANSLATIONS.widgets.charts.robotsCount, locale), {
              count: ctx.formattedValue
            })}`
        }
      },
      annotation: { ...ANNOTATIONS_CONFIG },
      datalabels: {
        display: true
      }
    }
  }
}

const CHART_CONFIG = createCompetitionsChartOptions('pl')

export default CHART_CONFIG
export { ANNOTATIONS_CONFIG, SCALES_CONFIG }
