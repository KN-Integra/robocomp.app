<template>
  <footer class="footer-bar w-full robocomp-bar-bg text-robocomp-white mt-auto font-orbitron">
    <div
      class="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 py-6 flex flex-col md:flex-row items-center justify-between gap-4"
    >
      <div class="flex flex-col sm:flex-row items-center gap-3 sm:gap-8">
        <div class="footer-copy text-sm shrink-0">
          © {{ currentYear }}
          <NuxtLink
            to="http://www.integra.agh.edu.pl"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-link no-underline cursor-pointer transition-colors duration-200"
          >
            KN Integra
          </NuxtLink>
        </div>

        <ContentRenderer
          v-if="footerDoc"
          :value="footerDoc"
          :excerpt="false"
          class="footer-md-content font-oxanium text-robocomp-white text-xs sm:text-sm leading-snug"
        >
          <template #empty></template>
        </ContentRenderer>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
        <div class="inline-flex items-center gap-5">
          <!-- TODO: Podmienić na docelowy adres LinkedIn i dodać target="_blank" -->
          <a
            href="#"
            rel="noopener noreferrer"
            class="footer-link no-underline cursor-pointer inline-flex items-center transition-colors duration-200"
            @click.prevent
          >
            <span class="sr-only">LinkedIn</span>
            <lazy-client-only>
              <fa-icon icon="fa-brands fa-linkedin" class="h-5 w-5" />
            </lazy-client-only>
          </a>

          <NuxtLink
            to="https://fb.com/festiwal.robocomp"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-link no-underline cursor-pointer inline-flex items-center transition-colors duration-200"
          >
            <span class="sr-only">Facebook</span>
            <lazy-client-only>
              <fa-icon icon="fa-brands fa-square-facebook" class="h-5 w-5" />
            </lazy-client-only>
          </NuxtLink>

          <NuxtLink
            to="https://www.instagram.com/festiwal_robocomp/"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-link no-underline cursor-pointer inline-flex items-center transition-colors duration-200"
          >
            <span class="sr-only">Instagram</span>
            <lazy-client-only>
              <fa-icon icon="fa-brands fa-instagram" class="h-5 w-5" />
            </lazy-client-only>
          </NuxtLink>
        </div>

        <nav
          v-if="footerLinks.length"
          class="inline-flex flex-wrap items-center justify-center gap-5 sm:gap-7 text-sm"
          :aria-label="t(UI_TRANSLATIONS.footer.navAria)"
        >
          <NuxtLink
            v-for="(link, index) in footerLinks"
            :key="`${index}-${link.link}`"
            :to="link.link"
            :target="link.external ? '_blank' : undefined"
            :rel="link.external ? 'noopener noreferrer' : undefined"
            class="footer-link no-underline cursor-pointer transition-colors duration-200"
          >
            {{ link.name }}
          </NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { DEFAULT_NAVIGATION } from '~/helpers/navigation'
import { UI_TRANSLATIONS } from '~/settings/i18n'

import type { NavigationPreferences } from '~/helpers/navigation'

const { t } = useLocale()
const navigation = useState<NavigationPreferences>('robocomp-navigation', () => DEFAULT_NAVIGATION)
const currentYear = new Date().getFullYear()

const { data: footerDoc } = await useAsyncData('layout-footer-content', async () => {
  try {
    return await queryContent().where({ _path: '/footer' }).findOne()
  } catch {
    return null
  }
})

const footerLinks = computed(() =>
  navigation.value.footer.map((item) => ({
    name: t(item.label),
    link: item.path,
    external: item.external
  }))
)
</script>

<style>
.footer-bar,
.footer-copy {
  color: rgb(var(--robocomp-white));
}

.footer-link {
  color: rgb(var(--robocomp-blue));
}

.footer-link:hover {
  color: rgb(var(--robocomp-white));
}

.footer-md-content,
.footer-md-content p {
  margin: 0;
  font-family: Oxanium, sans-serif;
  text-align: center;
  color: rgb(var(--robocomp-white));
}

@media (width >= 640px) {
  .footer-md-content,
  .footer-md-content p {
    text-align: left;
  }
}

.footer-md-content a {
  color: rgb(var(--robocomp-white));
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color 0.2s ease;
}

.footer-md-content a:hover,
.footer-md-content a:focus-visible {
  color: rgb(var(--robocomp-blue));
}
</style>
