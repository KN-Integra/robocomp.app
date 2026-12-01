/* eslint-env jest */

import { extractLocalizedTocLinks } from '../helpers/extractLocalizedToc'
import { detectPreferredLocale, formatLocalizedTemplate, normalizeLocale, pickLocalizedText } from '../helpers/i18n'
import prepareDataForSchedule from '../helpers/prepareDataForSchedule'
import { getCompetitionRules } from '../settings/competition-rules'

import type { MdcAstNode } from '../helpers/extractLocalizedToc'
import type { Schedule } from '../server/api/schedule/index.get'

describe('i18n helpers', () => {
  it('normalizes supported locale strings and rejects unsupported values', () => {
    expect(normalizeLocale('pl')).toBe('pl')
    expect(normalizeLocale('PL-pl')).toBe('pl')
    expect(normalizeLocale('en')).toBe('en')
    expect(normalizeLocale('en-US')).toBe('en')
    expect(normalizeLocale('de-DE')).toBeNull()
    expect(normalizeLocale(undefined)).toBeNull()
    expect(normalizeLocale(123)).toBeNull()
  })

  it('detects Polish for Polish browser preferences and English for non-Polish preferences', () => {
    expect(detectPreferredLocale('pl-PL,pl;q=0.9,en-US;q=0.8')).toBe('pl')
    expect(detectPreferredLocale('en-US,en;q=0.9,pl;q=0.8')).toBe('en')
    expect(detectPreferredLocale('de-DE,de;q=0.9')).toBe('en')
    expect(detectPreferredLocale('fr;q=0.5,pl;q=0.9')).toBe('pl')
    expect(detectPreferredLocale(null, ['pl-PL', 'en-US'])).toBe('pl')
    expect(detectPreferredLocale('pl-PL', ['en-GB', 'pl-PL'])).toBe('en')
    expect(detectPreferredLocale(null, [])).toBe('pl')
    expect(detectPreferredLocale(undefined, undefined)).toBe('pl')
  })

  it('picks localized text with bidirectional PL <-> EN fallback', () => {
    expect(pickLocalizedText({ pl: 'Cześć', en: 'Hello' }, 'pl')).toBe('Cześć')
    expect(pickLocalizedText({ pl: 'Cześć', en: 'Hello' }, 'en')).toBe('Hello')
    expect(pickLocalizedText({ pl: 'Tylko PL' }, 'en')).toBe('Tylko PL')
    expect(pickLocalizedText({ pl: '', en: 'Only EN' }, 'pl')).toBe('Only EN')
    expect(pickLocalizedText({ en: 'Only EN' }, 'pl')).toBe('Only EN')
    expect(pickLocalizedText('Plain', 'en')).toBe('Plain')
    expect(pickLocalizedText(undefined, 'pl')).toBe('')
  })

  it('formats localized templates safely', () => {
    expect(formatLocalizedTemplate('Edition {name} ({count})', { name: '2025', count: 12 })).toBe('Edition 2025 (12)')
    expect(formatLocalizedTemplate('No params {missing}', {})).toBe('No params {missing}')
  })
})

describe('extractLocalizedTocLinks', () => {
  it('filters ::lang slot headings for the active locale and preserves hierarchy', () => {
    const body: MdcAstNode = {
      type: 'root',
      children: [
        {
          type: 'element',
          tag: 'lang',
          props: {},
          children: [
            {
              type: 'element',
              tag: 'template',
              props: { 'v-slot:pl': '' },
              children: [
                { type: 'element', tag: 'h2', props: { id: 'o-nas' }, children: [{ type: 'text', value: 'O nas' }] },
                {
                  type: 'element',
                  tag: 'h3',
                  props: { id: 'historia' },
                  children: [{ type: 'text', value: 'Historia' }]
                }
              ]
            },
            {
              type: 'element',
              tag: 'template',
              props: { 'v-slot:en': '' },
              children: [
                {
                  type: 'element',
                  tag: 'h2',
                  props: { id: 'about-us' },
                  children: [{ type: 'text', value: 'About us' }]
                },
                { type: 'element', tag: 'h3', props: { id: 'history' }, children: [{ type: 'text', value: 'History' }] }
              ]
            }
          ]
        }
      ]
    }

    expect(extractLocalizedTocLinks(body, 'pl')).toEqual([
      {
        id: 'o-nas',
        depth: 2,
        text: 'O nas',
        children: [{ id: 'historia', depth: 3, text: 'Historia' }]
      }
    ])

    expect(extractLocalizedTocLinks(body, 'en')).toEqual([
      {
        id: 'about-us',
        depth: 2,
        text: 'About us',
        children: [{ id: 'history', depth: 3, text: 'History' }]
      }
    ])
  })

  it('falls back to the available slot when target language slot is missing and respects monolingual blocks', () => {
    const body: MdcAstNode = {
      type: 'root',
      children: [
        {
          type: 'element',
          tag: 'lang',
          props: {},
          children: [
            {
              type: 'element',
              tag: 'template',
              props: { 'v-slot:pl': '' },
              children: [
                { type: 'element', tag: 'h2', props: { id: 'sekcja' }, children: [{ type: 'text', value: 'Sekcja' }] }
              ]
            }
          ]
        },
        {
          type: 'element',
          tag: 'lang',
          props: { 'pl': '', ':pl': 'true' },
          children: [
            { type: 'element', tag: 'h2', props: { id: 'tylko-pl' }, children: [{ type: 'text', value: 'Tylko PL' }] }
          ]
        }
      ]
    }

    expect(extractLocalizedTocLinks(body, 'en')).toEqual([{ id: 'sekcja', depth: 2, text: 'Sekcja' }])
    expect(extractLocalizedTocLinks(body, 'pl')).toEqual([
      { id: 'sekcja', depth: 2, text: 'Sekcja' },
      { id: 'tylko-pl', depth: 2, text: 'Tylko PL' }
    ])
  })
})

describe('schedule and competition rules i18n', () => {
  it('strips Polish DB prefixes while localizing dataset labels', () => {
    const mockSchedule = [
      {
        id: 1,
        name: 'Otwarcie',
        type: 'organizational',
        competition: 'org',
        start_date: '2026-05-10T09:00:00Z',
        end_date: '2026-05-10T18:00:00Z'
      },
      {
        id: 2,
        name: 'Eliminacje Sumo',
        type: 'eliminations',
        competition: 'sumo',
        start_date: '2026-05-10T10:00:00Z',
        end_date: '2026-05-10T12:00:00Z'
      },
      {
        id: 3,
        name: 'Finał Sumo',
        type: 'finals',
        competition: 'sumo',
        start_date: '2026-05-10T15:00:00Z',
        end_date: '2026-05-10T16:30:00Z'
      }
    ] as unknown as Schedule[]

    const plData = prepareDataForSchedule('robots', mockSchedule, ['eliminations', 'finals'], 'pl')
    const enData = prepareDataForSchedule('robots', mockSchedule, ['eliminations', 'finals'], 'en')

    expect(plData.labels).toEqual(['Sumo'])
    expect(enData.labels).toEqual(['Sumo'])
    expect(plData.datasets.map((d) => d.label)).toEqual(['Eliminacje', 'Finał'])
    expect(enData.datasets.map((d) => d.label)).toEqual(['Eliminations', 'Finals'])
  })

  it('returns localized competition rules for PL and EN', () => {
    expect(getCompetitionRules('pl')['sumo-mega']).toContain('DOZWOLONE')
    expect(getCompetitionRules('en')['sumo-mega']).toContain('ALLOWED')
  })
})
