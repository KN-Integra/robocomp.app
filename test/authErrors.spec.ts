/* eslint-env jest */

import { getSafeRedirectPath, mapAuthError, normalizeApiBaseUrl } from '../helpers/authErrors'

describe('normalizeApiBaseUrl', () => {
  it('trims whitespace and strips trailing slashes', () => {
    expect(normalizeApiBaseUrl('https://api.example.com/v1')).toBe('https://api.example.com/v1')
    expect(normalizeApiBaseUrl('  https://api.example.com/v1///  ')).toBe('https://api.example.com/v1')
  })

  it('returns null for empty or non-string values', () => {
    for (const invalid of ['', '   ', '///', null, undefined, 123, {}]) {
      expect(normalizeApiBaseUrl(invalid)).toBeNull()
    }
  })
})

describe('getSafeRedirectPath', () => {
  it('allows relative internal paths including query strings and hashes', () => {
    expect(getSafeRedirectPath('/xillith')).toBe('/xillith')
    expect(getSafeRedirectPath('/xillith/agenda?tab=1#top')).toBe('/xillith/agenda?tab=1#top')
    expect(getSafeRedirectPath(['/xillith/registration-validation'])).toBe('/xillith/registration-validation')
  })

  it('falls back to /xillith for external URLs, protocol-relative paths, and unsafe strings', () => {
    for (const unsafe of [
      undefined,
      null,
      '',
      '   ',
      'https://evil.example/xillith',
      'http://evil.example',
      '//evil.example/xillith',
      'javascript:alert(1)',
      '/xillith\\evil',
      '/xillith\u0000admin',
      'xillith/agenda',
      123
    ]) {
      expect(getSafeRedirectPath(unsafe)).toBe('/xillith')
    }
  })
})

describe('mapAuthError', () => {
  it('maps Nitro/h3 401 Invalid email or password response to INVALID_CREDENTIALS', () => {
    const fetchError = {
      statusCode: 401,
      data: {
        url: '/v1/auth/login?resource=%2Frobocomp&method=GET',
        statusCode: 401,
        statusMessage: '',
        message: 'Invalid email or password',
        stack: ''
      }
    }

    const mapped = mapAuthError(fetchError)

    expect(mapped.code).toBe('INVALID_CREDENTIALS')
    expect(mapped.statusCode).toBe(401)
    expect(mapped.title).toContain('Nieprawidłowy adres e-mail lub hasło')
  })

  it('safely unwraps circular Ref-like objects without throwing', () => {
    const circularRef: Record<string, unknown> = {
      value: {
        statusCode: 401,
        message: 'Invalid email or password'
      }
    }
    const dep: Record<string, unknown> = { computed: circularRef }
    circularRef.dep = dep

    const mapped = mapAuthError(circularRef)

    expect(mapped.code).toBe('INVALID_CREDENTIALS')
    expect(mapped.statusCode).toBe(401)
  })

  it('maps 403, 400, 422, 429, 500, and 503 status codes cleanly', () => {
    expect(mapAuthError({ statusCode: 403 }).code).toBe('FORBIDDEN')
    expect(mapAuthError({ statusCode: 400 }).code).toBe('VALIDATION_ERROR')
    expect(mapAuthError({ response: { status: 422 } }).code).toBe('VALIDATION_ERROR')
    expect(mapAuthError({ statusCode: 429 }).code).toBe('RATE_LIMITED')

    const serverErr = mapAuthError({ statusCode: 503 })
    expect(serverErr.code).toBe('SERVER_ERROR')
    expect(serverErr.title).toContain('503')
  })

  it('maps missing API URL config error to CONFIG_ERROR', () => {
    const mapped = mapAuthError(new Error('MISSING_INTEGRA_API_URL'))

    expect(mapped.code).toBe('CONFIG_ERROR')
    expect(mapped.statusCode).toBeUndefined()
  })

  it('maps network failures without statusCode to NETWORK_ERROR', () => {
    const mapped = mapAuthError(new TypeError('Failed to fetch'))

    expect(mapped.code).toBe('NETWORK_ERROR')
    expect(mapped.statusCode).toBeUndefined()
  })

  it('maps unhandled HTTP status codes to UNKNOWN_ERROR', () => {
    const mapped = mapAuthError({ statusCode: 418 })

    expect(mapped.code).toBe('UNKNOWN_ERROR')
    expect(mapped.statusCode).toBe(418)
  })
})
