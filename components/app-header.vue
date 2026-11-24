<template>
  <header id="page-header" class="w-full h-20 font-orbitron">
    <div class="fixed top-0 left-0 z-50 w-full h-20 robocomp-bar-bg">
      <div class="w-full h-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 flex items-center justify-between gap-4">
        <NuxtLink
          to="/"
          class="linked-image-blue shrink-0 flex items-center no-underline"
          :aria-label="t(UI_TRANSLATIONS.header.homeAria)"
          @click="dropdownVisible = false"
        >
          <img
            src="/logo/robocomp_logotyp.png"
            alt="ROBOCOMP"
            class="h-10 sm:h-11 lg:h-12 w-auto object-contain select-none"
          />
        </NuxtLink>

        <div class="hidden lg:flex items-center gap-8 xl:gap-10">
          <nav
            v-if="navLinks.length"
            class="flex items-center gap-6 xl:gap-9"
            :aria-label="t(UI_TRANSLATIONS.header.navAria)"
          >
            <NuxtLink
              v-for="(link, index) in navLinks"
              :key="`${index}-${link.link}`"
              :to="link.link"
              :target="link.external ? '_blank' : undefined"
              :rel="link.external ? 'noopener noreferrer' : undefined"
              class="header-nav-link no-underline whitespace-nowrap text-base font-normal tracking-wide transition-colors duration-200"
              :class="isLinkActive(link.link) ? 'header-nav-link-active' : ''"
            >
              {{ link.name }}
            </NuxtLink>
          </nav>

          <div
            class="flex flex-col items-center justify-center pl-2 leading-tight"
            :aria-label="t(UI_TRANSLATIONS.header.langAria)"
          >
            <button
              type="button"
              class="text-sm font-medium tracking-wider leading-tight transition-colors duration-200"
              :class="locale === 'pl' ? 'header-lang-active cursor-default' : 'header-lang-inactive cursor-pointer'"
              :aria-current="locale === 'pl' ? 'true' : undefined"
              @click="setLocale('pl')"
            >
              PL
            </button>
            <button
              type="button"
              class="text-sm font-medium tracking-wider leading-tight transition-colors duration-200"
              :class="locale === 'en' ? 'header-lang-active cursor-default' : 'header-lang-inactive cursor-pointer'"
              :aria-current="locale === 'en' ? 'true' : undefined"
              @click="setLocale('en')"
            >
              EN
            </button>
          </div>
        </div>

        <div class="flex lg:hidden items-center">
          <button
            type="button"
            class="header-menu-btn p-2 transition-colors duration-200"
            :aria-expanded="dropdownVisible"
            :aria-label="t(UI_TRANSLATIONS.header.openMenuAria)"
            @click="dropdownVisible = !dropdownVisible"
          >
            <lazy-client-only>
              <fa-icon :icon="dropdownVisible ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'" class="w-6 h-6" />
            </lazy-client-only>
          </button>
        </div>
      </div>

      <transition name="mobile-menu">
        <div v-show="dropdownVisible" class="absolute top-20 left-0 z-40 w-full lg:hidden">
          <div
            class="bg-robocomp-dark-1/95 border-t border-robocomp-dark-3 shadow-lg flex flex-col items-center py-4 gap-1 max-h-[calc(100vh_-_5rem)] overflow-y-auto"
          >
            <NuxtLink
              v-for="(link, index) in navLinks"
              :key="`${index}-${link.link}`"
              :to="link.link"
              :target="link.external ? '_blank' : undefined"
              :rel="link.external ? 'noopener noreferrer' : undefined"
              class="header-nav-link w-full py-3 px-6 text-center no-underline text-base font-normal tracking-wide transition-colors duration-200 hover:bg-robocomp-dark-2"
              :class="isLinkActive(link.link) ? 'header-nav-link-active bg-robocomp-dark-2' : ''"
              @click="dropdownVisible = false"
            >
              {{ link.name }}
            </NuxtLink>

            <div v-if="navLinks.length" class="w-3/4 border-t border-robocomp-dark-3 my-2"></div>

            <div class="flex items-center justify-center gap-4 py-2" :aria-label="t(UI_TRANSLATIONS.header.langAria)">
              <button
                type="button"
                class="text-sm font-medium tracking-wider transition-colors duration-200"
                :class="locale === 'pl' ? 'header-lang-active cursor-default' : 'header-lang-inactive cursor-pointer'"
                :aria-current="locale === 'pl' ? 'true' : undefined"
                @click="setLocale('pl')"
              >
                PL
              </button>
              <button
                type="button"
                class="text-sm font-medium tracking-wider transition-colors duration-200"
                :class="locale === 'en' ? 'header-lang-active cursor-default' : 'header-lang-inactive cursor-pointer'"
                :aria-current="locale === 'en' ? 'true' : undefined"
                @click="setLocale('en')"
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { DEFAULT_NAVIGATION, isNavigationPathActive } from '~/helpers/navigation'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { NavigationPreferences } from '~/helpers/navigation'

const { locale, setLocale, t } = useLocale()
const navigation = useState<NavigationPreferences>('robocomp-navigation', () => DEFAULT_NAVIGATION)

const navLinks = computed(() =>
  navigation.value.header.map((item) => ({
    name: t(item.label),
    link: item.path,
    external: item.external
  }))
)

const route = useRoute()
const dropdownVisible = ref(false)

function isLinkActive(path: string): boolean {
  return isNavigationPathActive(path, route.path)
}

watch(
  () => route.path,
  () => {
    dropdownVisible.value = false
  }
)
</script>

<style>
.header-nav-link,
.header-lang-inactive,
.header-menu-btn {
  color: rgb(var(--robocomp-white));
}

.header-nav-link:hover,
.header-nav-link-active,
.header-lang-active,
.header-menu-btn:hover {
  color: rgb(var(--robocomp-blue));
}

.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

.mobile-menu-leave-from,
.mobile-menu-enter-to {
  opacity: 1;
  transform: translateY(0);
}
</style>
