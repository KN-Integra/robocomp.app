<script setup lang="ts">
import { getSafeRedirectPath, mapAuthError } from '@/helpers/authErrors'
import { useUserStore } from '~/store/user.store'

import type { UserAuthError } from '@/helpers/authErrors'

const userStore = useUserStore()
const $route = useRoute()

const showPassword = ref(false)
const isLoading = ref(false)
const authError = ref<UserAuthError | null>(null)

/** Toggle password visibility */
function togglePasswordVisibility() {
  showPassword.value = !showPassword.value
}

const password = ref('')
const email = ref('')

watch([email, password], () => {
  if (authError.value) {
    authError.value = null
  }
})

/** Login user */
async function login() {
  if (isLoading.value) {
    return
  }

  authError.value = null
  isLoading.value = true

  try {
    await userStore.login(email.value.trim(), password.value)

    await navigateTo(getSafeRedirectPath($route.query.redirect, '/xillith'))
  } catch (err) {
    authError.value = mapAuthError(err)

    if (import.meta.dev) {
      console.error('[XILLITH Login Error]', err)
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div
    class="w-full bg-white rounded-lg shadow-lg dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-neutral-800 dark:border-neutral-700"
  >
    <div class="px-6 py-6 space-y-4 md:space-y-6 sm:px-8">
      <h1
        class="text-xl inline-flex justify-center items-center w-full font-bold leading-tight tracking-tight text-neutral-900 md:text-2xl dark:text-white"
      >
        Zaloguj się do systemu XILLITH
      </h1>

      <div
        v-if="authError"
        role="alert"
        aria-live="assertive"
        class="p-4 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50 dark:bg-neutral-900 dark:text-red-400 dark:border-red-800"
      >
        <p class="font-semibold">{{ authError.title }}</p>
        <p class="mt-1">{{ authError.description }}</p>
      </div>

      <form class="space-y-4 md:space-y-6" @submit.prevent="login()">
        <div>
          <label for="email" class="block mb-2 text-sm font-medium text-neutral-900 dark:text-white">
            Twój login (adres email)
          </label>
          <input
            id="email"
            v-model="email"
            type="email"
            name="email"
            class="bg-neutral-50 border border-neutral-300 text-neutral-900 sm:text-sm rounded-lg focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5 disabled:opacity-60 dark:bg-neutral-700 dark:border-neutral-600 dark:placeholder-neutral-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            placeholder="name@company.com"
            required
            autocomplete="email"
            :disabled="isLoading"
            :aria-invalid="Boolean(authError)"
          />
        </div>

        <div class="relative">
          <label for="password" class="block mb-2 text-sm font-medium text-neutral-900 dark:text-white"> Hasło </label>
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            name="password"
            :placeholder="showPassword ? 'Wpisz hasło' : '••••••••'"
            class="bg-neutral-50 border border-neutral-300 text-neutral-900 sm:text-sm rounded-lg focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5 pr-11 disabled:opacity-60 dark:bg-neutral-700 dark:border-neutral-600 dark:placeholder-neutral-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            required
            autocomplete="current-password"
            :disabled="isLoading"
            :aria-invalid="Boolean(authError)"
          />

          <button
            type="button"
            class="absolute right-3 top-9 text-neutral-600 dark:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            :aria-label="showPassword ? 'Ukryj hasło' : 'Pokaż hasło'"
            :aria-pressed="showPassword"
            :disabled="isLoading"
            @click="togglePasswordVisibility()"
          >
            <lazy-client-only>
              <fa-icon class="w-6 h-6" :icon="showPassword ? 'far fa-eye-slash' : 'far fa-eye'" />
            </lazy-client-only>
          </button>
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:opacity-60 disabled:cursor-not-allowed dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 shadow-md"
        >
          {{ isLoading ? 'Logowanie…' : 'Zaloguj się' }}
        </button>
      </form>
    </div>
  </div>
</template>
