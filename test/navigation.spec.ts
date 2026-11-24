/* eslint-env jest */

import {
  DEFAULT_NAVIGATION,
  FALLBACK_NAVIGATION,
  isNavigationPathActive,
  normalizeNavigation,
  normalizeNavigationLabel,
  normalizeNavigationPath
} from '../helpers/navigation'

describe('navigation preferences', () => {
  it('loads default navigation from content/preferences/navigation.json', () => {
    expect(DEFAULT_NAVIGATION.header).toHaveLength(6)
    expect(DEFAULT_NAVIGATION.footer).toHaveLength(4)

    expect(DEFAULT_NAVIGATION.header[0]).toEqual({
      path: '/blog/about',
      label: { pl: 'O\u00A0Nas', en: 'About\u00A0Us' },
      external: false
    })
    expect(DEFAULT_NAVIGATION.footer[3]).toEqual({
      path: '/xillith',
      label: { pl: 'Panel admina', en: 'Admin panel' },
      external: false
    })
  })

  it('returns cloned fallback navigation for non-object root inputs', () => {
    for (const invalidInput of [null, undefined, 'invalid', 42, ['a']]) {
      const normalized = normalizeNavigation(invalidInput)
      expect(normalized).toEqual(FALLBACK_NAVIGATION)
      expect(normalized).not.toBe(FALLBACK_NAVIGATION)
      expect(normalized.header).not.toBe(FALLBACK_NAVIGATION.header)
      expect(normalized.footer).not.toBe(FALLBACK_NAVIGATION.footer)
    }
  })

  it('normalizes string and object labels with single-language support', () => {
    expect(normalizeNavigationLabel('  Regulamin  ')).toEqual({ pl: 'Regulamin', en: 'Regulamin' })
    expect(normalizeNavigationLabel({ pl: ' Kontakt ' })).toEqual({ pl: 'Kontakt' })
    expect(normalizeNavigationLabel({ en: ' Contact ' })).toEqual({ en: 'Contact' })
    expect(normalizeNavigationLabel({ pl: 'O\u00A0Nas', en: 'About\u00A0Us' })).toEqual({
      pl: 'O\u00A0Nas',
      en: 'About\u00A0Us'
    })

    for (const invalidLabel of ['', '   ', null, undefined, {}, { pl: '', en: '  ' }, 123]) {
      expect(normalizeNavigationLabel(invalidLabel)).toBeNull()
    }
  })

  it('validates internal paths and HTTP(S) URLs while rejecting unsafe schemes', () => {
    expect(normalizeNavigationPath('/blog/about')).toEqual({ path: '/blog/about', isHttpUrl: false })
    expect(normalizeNavigationPath('https://robocomp.info/docs')).toEqual({
      path: 'https://robocomp.info/docs',
      isHttpUrl: true
    })
    expect(normalizeNavigationPath('http://example.com')).toEqual({
      path: 'http://example.com',
      isHttpUrl: true
    })

    for (const unsafePath of [
      '',
      '   ',
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      '//evil.example.com/phish',
      '/foo\\bar',
      'blog/about',
      '/blog/\u0000about',
      null,
      123
    ]) {
      expect(normalizeNavigationPath(unsafePath)).toBeNull()
    }
  })

  it('handles external flags, explicit empty arrays, and fallback on all-invalid arrays', () => {
    const custom = normalizeNavigation({
      header: [
        { path: 'https://example.org', label: { pl: 'Zewnętrzny', en: 'External' } },
        { path: '/docs/pdf/rules.pdf', label: 'PDF', external: true },
        { path: 'javascript:alert(1)', label: 'XSS' }
      ],
      footer: []
    })

    expect(custom.header).toEqual([
      { path: 'https://example.org', label: { pl: 'Zewnętrzny', en: 'External' }, external: true },
      { path: '/docs/pdf/rules.pdf', label: { pl: 'PDF', en: 'PDF' }, external: true }
    ])
    expect(custom.footer).toEqual([])

    const allInvalid = normalizeNavigation({
      header: [{ path: 'javascript:alert(1)', label: 'Bad' }],
      footer: 'not-an-array'
    })
    expect(allInvalid).toEqual(FALLBACK_NAVIGATION)
  })
})

describe('isNavigationPathActive', () => {
  it('matches root, exact paths, and nested subpaths without false prefix matches', () => {
    expect(isNavigationPathActive('/', '/')).toBe(true)
    expect(isNavigationPathActive('/', '/blog/about')).toBe(false)

    expect(isNavigationPathActive('/blog/about', '/blog/about')).toBe(true)
    expect(isNavigationPathActive('/blog/about', '/blog/about/team')).toBe(true)
    expect(isNavigationPathActive('/blog/about?tab=1#top', '/blog/about')).toBe(true)
    expect(isNavigationPathActive('/blog/about/', '/blog/about/team')).toBe(true)
    expect(isNavigationPathActive('/blog/about', '/blog/about-us')).toBe(false)
  })

  it('returns false for external URLs and protocol-relative paths', () => {
    expect(isNavigationPathActive('https://example.com/blog/about', '/blog/about')).toBe(false)
    expect(isNavigationPathActive('//example.com/blog/about', '/blog/about')).toBe(false)
  })
})
