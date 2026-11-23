import { pickLocalizedText } from '~/helpers/i18n'

import type { Locale, LocalizedValue } from '~/helpers/i18n'

const COMPETITION_RULES_I18N: Record<string, LocalizedValue> = {
  'sumo-mega': {
    pl: '200x200 mm, 3 kg, magnesy DOZWOLONE',
    en: '200x200 mm, 3 kg, magnets ALLOWED'
  },
  'sumo-standard': {
    pl: '200x200 mm, 3 kg, magnesy NIEDOZWOLONE',
    en: '200x200 mm, 3 kg, magnets NOT ALLOWED'
  },
  'sumo-mini': {
    pl: '100x100 mm, 500 g, magnesy NIEDOZWOLONE',
    en: '100x100 mm, 500 g, magnets NOT ALLOWED'
  },
  'sumo-micro': {
    pl: '50x50 mm, 100 g, magnesy NIEDOZWOLONE',
    en: '50x50 mm, 100 g, magnets NOT ALLOWED'
  },
  'sumo-lego': {
    pl: '200x200 mm, 2 kg, WYŁĄCZNIE KLOCKI LEGO',
    en: '200x200 mm, 2 kg, LEGO BRICKS ONLY'
  },
  'sumo-lego-light': {
    pl: '200x200 mm, 1 kg, WYŁĄCZNIE KLOCKI LEGO',
    en: '200x200 mm, 1 kg, LEGO BRICKS ONLY'
  },
  'linefollower-standard': {
    pl: '210x297 mm (A4), turbiny NIEDOZWOLONE',
    en: '210x297 mm (A4), turbines NOT ALLOWED'
  },
  'linefollower-enhanced': {
    pl: '210x297 mm (A4), turbiny NIEDOZWOLONE',
    en: '210x297 mm (A4), turbines NOT ALLOWED'
  },
  'linefollower-lego': {
    pl: '210x297 mm (A4), turbiny NIEDOZWOLONE, WYŁĄCZNIE KLOCKI LEGO',
    en: '210x297 mm (A4), turbines NOT ALLOWED, LEGO BRICKS ONLY'
  },
  'smashbot-mini': {
    pl: '400x400x400 mm, 454 g (1 lbs)',
    en: '400x400x400 mm, 454 g (1 lbs)'
  },
  'freestyle': {
    pl: '😊',
    en: '😊'
  },
  'micromouse': {
    pl: '160x160 mm',
    en: '160x160 mm'
  },
  'robosprint': {
    pl: '1m szerokości, kończyny MINIMUM 2 STOPNIE SWOBODY',
    en: '1 m width, limbs MINIMUM 2 DEGREES OF FREEDOM'
  },
  'delivery-boy': {
    pl: 'DRON',
    en: 'DRONE'
  },
  'radio-silent': {
    pl: 'DRON, Brak komunikacji radiowej z dronem podczas rundy',
    en: 'DRONE, No radio communication with the drone during the round'
  }
}

export function getCompetitionRules(locale: Locale = 'pl'): Record<string, string> {
  return Object.fromEntries(
    Object.entries(COMPETITION_RULES_I18N).map(([key, value]) => [key, pickLocalizedText(value, locale)])
  )
}

const COMPETITION_RULES = getCompetitionRules('pl')

export default COMPETITION_RULES
