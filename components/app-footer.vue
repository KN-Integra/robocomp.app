<template>
  <footer class="footer-bar w-full robocomp-bar-bg text-robocomp-white mt-auto font-orbitron">
    <div
      class="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 py-6 flex flex-col md:flex-row items-center justify-between gap-4"
    >
      <div class="footer-copy text-sm">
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
          class="inline-flex flex-wrap items-center justify-center gap-5 sm:gap-7 text-sm"
          :aria-label="t(UI_TRANSLATIONS.footer.navAria)"
        >
          <NuxtLink to="/blog/about" class="footer-link no-underline cursor-pointer transition-colors duration-200">
            {{ t(UI_TRANSLATIONS.footer.about) }}
          </NuxtLink>
          <NuxtLink
            to="/blog/regulations"
            class="footer-link no-underline cursor-pointer transition-colors duration-200"
          >
            {{ t(UI_TRANSLATIONS.footer.regulations) }}
          </NuxtLink>
          <NuxtLink to="/blog/contact" class="footer-link no-underline cursor-pointer transition-colors duration-200">
            {{ t(UI_TRANSLATIONS.footer.contact) }}
          </NuxtLink>
          <NuxtLink to="/xillith" class="footer-link no-underline cursor-pointer transition-colors duration-200">
            {{ t(UI_TRANSLATIONS.footer.adminPanel) }}
          </NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { UI_TRANSLATIONS } from '~/settings/i18n'

const { t } = useLocale()
const currentYear = new Date().getFullYear()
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
</style>
