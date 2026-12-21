import { defineStore } from 'pinia'

import { normalizeApiBaseUrl } from '@/helpers/authErrors'

import type { LoginResponseBody } from '~/types/auth/Login'

const BASE_RESOURCE = '/robocomp'

function getIntegraApiUrl(): string {
  const runtimeConfig = useRuntimeConfig()
  const apiUrl = normalizeApiBaseUrl(runtimeConfig?.public?.INTEGRA_API_URL)

  if (!apiUrl) {
    throw new Error('MISSING_INTEGRA_API_URL')
  }

  return apiUrl
}

export const useUserStore = defineStore({
  id: 'user-store',
  persist: {
    pick: ['accessToken', 'tokenType']
  },
  state: () => {
    return {
      accessToken: '',
      tokenType: ''
    }
  },
  actions: {
    clearSession() {
      this.accessToken = ''
      this.tokenType = ''
    },
    async logout() {
      const hasCredentials = Boolean(this.tokenType && this.accessToken)
      const authHeader = `${this.tokenType} ${this.accessToken}`

      this.clearSession()

      if (hasCredentials) {
        const apiUrl = getIntegraApiUrl()

        try {
          await $fetch<{ message: string }>(`${apiUrl}/auth/logout`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': authHeader
            }
          })
        } catch (err: unknown) {
          const status =
            (err as { statusCode?: number; response?: { status?: number } })?.statusCode ??
            (err as { response?: { status?: number } })?.response?.status

          if (status !== 401) {
            throw err
          }
        }
      }

      return navigateTo('/xillith/login')
    },
    async login(email: string, password: string) {
      const apiUrl = getIntegraApiUrl()
      const data = await $fetch<LoginResponseBody>(`${apiUrl}/auth/login`, {
        params: {
          resource: BASE_RESOURCE,
          method: 'GET'
        },
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: {
          email,
          password
        }
      })

      if (!data?.accessToken || !data?.tokenType) {
        throw new Error('Invalid authentication response')
      }

      this.accessToken = data.accessToken
      this.tokenType = data.tokenType
    },
    async me() {
      const apiUrl = getIntegraApiUrl()
      const data = await $fetch(`${apiUrl}/auth/me`, {
        params: {
          resource: BASE_RESOURCE,
          method: 'GET'
        },
        headers: {
          Authorization: `${this.tokenType} ${this.accessToken}`
        }
      })

      if (!data) {
        throw new Error('No value')
      }

      return data
    }
  }
})
