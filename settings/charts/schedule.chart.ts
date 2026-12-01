import Qty from 'js-quantities'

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

export function createScheduleChartOptions(locale: Locale = 'pl') {
  const dateLocale = locale === 'en' ? 'en-GB' : 'pl-PL'
  const chartTranslations = UI_TRANSLATIONS.widgets.charts

  return {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      tooltip: {
        enabled: true,
        callbacks: {
          title: (items: { label: string; dataset: { label: string } }[]) =>
            `${items[0].label} (${items[0].dataset.label})`,
          label: (ctx: { label: string; dataset: { label: string }; raw: number[] }) => {
            const label = []

            if (!Array.isArray(ctx.raw)) {
              return ctx.label
            }

            const timeDelta = ctx.raw[1] - ctx.raw[0]
            const duration = Qty(timeDelta, 'ms').to('h').scalar
            const hours = duration | 0
            const minutes = Math.round((duration - hours) * 60)
            const minutesStr = minutes < 10 ? `0${minutes}` : String(minutes)

            label.push(
              formatLocalizedTemplate(pickLocalizedText(chartTranslations.duration, locale), {
                hours,
                minutes: minutesStr
              })
            )

            const startTime = new Date(ctx.raw[0]).toLocaleTimeString(dateLocale, {
              hour: '2-digit',
              minute: '2-digit'
            })
            const endTime = new Date(ctx.raw[1]).toLocaleTimeString(dateLocale, {
              hour: '2-digit',
              minute: '2-digit'
            })

            label.push(formatLocalizedTemplate(pickLocalizedText(chartTranslations.start, locale), { time: startTime }))
            label.push(formatLocalizedTemplate(pickLocalizedText(chartTranslations.end, locale), { time: endTime }))

            return label
          }
        }
      },
      annotation: { ...ANNOTATIONS_CONFIG },
      datalabels: {
        display: false,
        color: (ctx: { dataset: { label: string } }) =>
          ctx.dataset.label === 'Finał' || ctx.dataset.label === 'Finals' ? 'white' : 'black',
        formatter: (value: number, ctx: { dataset: { label: string } }) => {
          if (!Array.isArray(value)) {
            return null
          }

          return ctx.dataset.label
        }
      }
    },
    scales: {
      ...SCALES_CONFIG,
      y: {
        ...SCALES_CONFIG.y
      }
    }
  }
}

const CHART_CONFIG = createScheduleChartOptions('pl')

export default CHART_CONFIG
export { ANNOTATIONS_CONFIG, SCALES_CONFIG }
