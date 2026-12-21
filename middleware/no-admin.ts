import { getSafeRedirectPath } from '@/helpers/authErrors'
import { useUserStore } from '~/store/user.store'

export default defineNuxtRouteMiddleware(async (to) => {
  const userStore = useUserStore()

  if (userStore.tokenType && userStore.accessToken) {
    try {
      await userStore.me()

      return {
        path: getSafeRedirectPath(to.query.redirect, '/xillith')
      }
    } catch {
      userStore.clearSession()
    }
  }
})
