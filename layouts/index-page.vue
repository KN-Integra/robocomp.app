<template>
  <div class="min-h-screen w-full overflow-x-hidden flex flex-col bg-robocomp-dark-2 text-robocomp-white">
    <AppHeader class="z-50 absolute top-0 left-0" />

    <HeroSection />

    <div class="relative flex-1 flex flex-col robocomp-page-bg text-robocomp-white z-0">
      <HexBackground />

      <div class="relative z-10 flex-1 flex flex-col pt-44 md:pt-44 lg:pt-48 md:px-16 lg:px-28">
        <slot></slot>
      </div>

      <AppFooter class="relative z-20" />
    </div>
  </div>
</template>
