/* eslint-env jest */

import { isExcludedFromSitemap, normalizeSnippetName, resolveSnippetPaths } from '../helpers/contentSnippets'

describe('normalizeSnippetName', () => {
  it('accepts valid single and nested snippet names and normalizes slashes, extension, and casing', () => {
    expect(normalizeSnippetName('header-intro')).toBe('header-intro')
    expect(normalizeSnippetName('  /Headers/Main_Title.md/  ')).toBe('headers/main_title')
    expect(normalizeSnippetName('section-1/sub_part-2')).toBe('section-1/sub_part-2')
  })

  it('rejects path traversal, backslashes, empty segments, underscores at segment start, and non-strings', () => {
    const invalidInputs: unknown[] = [
      '',
      '   ',
      '/',
      '.md',
      '../about',
      'a/../b',
      '..\\about',
      'foo\\bar',
      'a//b',
      '_dir',
      'foo/_bar',
      'a?b=1',
      'a#b',
      'with space',
      null,
      undefined,
      123,
      {}
    ]

    for (const input of invalidInputs) {
      expect(normalizeSnippetName(input)).toBeNull()
    }
  })
})

describe('resolveSnippetPaths', () => {
  it('returns the global _snippets path for standard routes', () => {
    expect(resolveSnippetPaths('header-intro', '/blog/about')).toEqual(['/_snippets/header-intro'])
    expect(resolveSnippetPaths('headers/Main.md')).toEqual(['/_snippets/headers/main'])
  })

  it('returns archive-specific _snippets path with global fallback for archive routes', () => {
    expect(resolveSnippetPaths('header-intro', '/archive/2025/blog/about')).toEqual([
      '/archive/2025/_snippets/header-intro',
      '/_snippets/header-intro'
    ])
    expect(resolveSnippetPaths('header-intro', '/archive/2024')).toEqual([
      '/archive/2024/_snippets/header-intro',
      '/_snippets/header-intro'
    ])
  })

  it('returns an empty array for invalid snippet names', () => {
    expect(resolveSnippetPaths('../secret', '/blog/about')).toEqual([])
    expect(resolveSnippetPaths('', '/archive/2025/blog/about')).toEqual([])
  })
})

describe('isExcludedFromSitemap', () => {
  it('excludes partials, drafts, /main_page, _snippets paths, and missing paths', () => {
    expect(isExcludedFromSitemap(null)).toBe(true)
    expect(isExcludedFromSitemap(undefined)).toBe(true)
    expect(isExcludedFromSitemap({})).toBe(true)
    expect(isExcludedFromSitemap({ _path: '/blog/about', _partial: true })).toBe(true)
    expect(isExcludedFromSitemap({ _path: '/blog/about', _draft: true })).toBe(true)
    expect(isExcludedFromSitemap({ _path: '/main_page' })).toBe(true)
    expect(isExcludedFromSitemap({ _path: '/_snippets/foo' })).toBe(true)
    expect(isExcludedFromSitemap({ _path: '/archive/2025/_snippets/foo' })).toBe(true)
  })

  it('allows regular published documents', () => {
    expect(isExcludedFromSitemap({ _path: '/blog/about', _partial: false, _draft: false })).toBe(false)
    expect(isExcludedFromSitemap({ _path: '/archive/2025/blog/about' })).toBe(false)
    expect(isExcludedFromSitemap({ _path: '/docs' })).toBe(false)
  })
})
