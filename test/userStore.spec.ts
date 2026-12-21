/* eslint-env jest */

import { createPinia, setActivePinia } from 'pinia'

import { mapAuthError } from '../helpers/authErrors'
import { useUserStore } from '../store/user.store'

const mockGlobal = globalThis as unknown as {
  $fetch: jest.Mock
  useRuntimeConfig: jest.Mock
  navigateTo: jest.Mock
}

describe('useUserStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())

    mockGlobal.$fetch = jest.fn()
    mockGlobal.useRuntimeConfig = jest.fn(() => ({
      public: {
        INTEGRA_API_URL: 'https://api.example.com/v1/'
      }
    }))
    mockGlobal.navigateTo = jest.fn()
  })

  it('does not store INTEGRA_API_URL in reactive state', () => {
    const store = useUserStore()

    expect(store.$state).toEqual({
      accessToken: '',
      tokenType: ''
    })
  })

  it('logs in via $fetch and preserves special characters including literal backslash-n in password', async () => {
    mockGlobal.$fetch.mockResolvedValueOnce({
      accessToken: 'jwt-token',
      tokenType: 'Bearer'
    })

    const store = useUserStore()
    const specialPassword = 'a^b%c]d(e\\nf'

    await store.login('admin@example.com', specialPassword)

    expect(mockGlobal.$fetch).toHaveBeenCalledWith('https://api.example.com/v1/auth/login', {
      params: {
        resource: '/robocomp',
        method: 'GET'
      },
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: {
        email: 'admin@example.com',
        password: specialPassword
      }
    })
    expect(store.accessToken).toBe('jwt-token')
    expect(store.tokenType).toBe('Bearer')
  })

  it('throws a clean error on 401 that mapAuthError maps without circular JSON failure', async () => {
    const apiError = {
      statusCode: 401,
      data: {
        url: '/v1/auth/login?resource=%2Frobocomp&method=GET',
        statusCode: 401,
        statusMessage: '',
        message: 'Invalid email or password',
        stack: ''
      }
    }
    mockGlobal.$fetch.mockRejectedValueOnce(apiError)

    const store = useUserStore()

    let caught: unknown
    try {
      await store.login('admin@example.com', 'wrong-password')
    } catch (err) {
      caught = err
    }

    expect(caught).toBe(apiError)
    expect(() => JSON.stringify(caught)).not.toThrow()
    expect(mapAuthError(caught).code).toBe('INVALID_CREDENTIALS')
    expect(store.accessToken).toBe('')
    expect(store.tokenType).toBe('')
  })

  it('throws MISSING_INTEGRA_API_URL when runtime config is empty', async () => {
    mockGlobal.useRuntimeConfig.mockReturnValue({
      public: {
        INTEGRA_API_URL: ''
      }
    })

    const store = useUserStore()

    await expect(store.login('admin@example.com', 'password')).rejects.toThrow('MISSING_INTEGRA_API_URL')
    expect(mockGlobal.$fetch).not.toHaveBeenCalled()
  })

  it('clears local tokens on logout, ignores 401 from logout endpoint, and navigates to login', async () => {
    mockGlobal.$fetch.mockRejectedValueOnce({ statusCode: 401 })

    const store = useUserStore()
    store.accessToken = 'expired-token'
    store.tokenType = 'Bearer'

    await store.logout()

    expect(store.accessToken).toBe('')
    expect(store.tokenType).toBe('')
    expect(mockGlobal.$fetch).toHaveBeenCalledWith('https://api.example.com/v1/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer expired-token'
      }
    })
    expect(mockGlobal.navigateTo).toHaveBeenCalledWith('/xillith/login')
  })

  it('clears session synchronously via clearSession()', () => {
    const store = useUserStore()
    store.accessToken = 'token'
    store.tokenType = 'Bearer'

    store.clearSession()

    expect(store.accessToken).toBe('')
    expect(store.tokenType).toBe('')
  })
})
