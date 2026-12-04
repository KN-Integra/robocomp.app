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

function getPaletteBlueColor(): string {
  if (typeof document !== 'undefined') {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--robocomp-blue').trim()
    if (raw) {
      const channels = raw.split(/\s+/).filter(Boolean)
      if (channels.length >= 3) {
        return `rgb(${channels[0]}, ${channels[1]}, ${channels[2]})`
      }
    }
  }

  return '#00ACDC'
}

export function createCompetitionsChartOptions(locale: Locale = 'pl') {
  const paletteBlue = getPaletteBlueColor()

  return {
    maintainAspectRatio: false,
    elements: {
      arc: {
        borderWidth: 0,
        borderColor: 'transparent',
        hoverBorderWidth: 0
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'right',
        labels: {
          color: paletteBlue,
          boxWidth: 14,
          boxHeight: 14,
          padding: 14,
          font: {
            family: 'Oxanium, sans-serif',
            size: 14,
            weight: 600
          }
        }
      },
      tooltip: {
        enabled: true,
        titleFont: {
          family: 'Oxanium, sans-serif'
        },
        bodyFont: {
          family: 'Oxanium, sans-serif'
        },
        callbacks: {
          label: (ctx: { formattedValue: string }) =>
            ` ${formatLocalizedTemplate(pickLocalizedText(UI_TRANSLATIONS.widgets.charts.robotsCount, locale), {
              count: ctx.formattedValue
            })}`
        }
      },
      annotation: { ...ANNOTATIONS_CONFIG },
      datalabels: {
        display: true,
        color: '#FFFFFF',
        borderWidth: 0,
        font: {
          family: 'Oxanium, sans-serif',
          size: 13,
          weight: 'bold' as const
        }
      }
    }
  }
}

const CHART_CONFIG = createCompetitionsChartOptions('pl')

export default CHART_CONFIG
export { ANNOTATIONS_CONFIG, SCALES_CONFIG }
