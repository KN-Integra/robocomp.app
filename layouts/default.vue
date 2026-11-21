<template>
  <div class="relative min-h-screen w-full overflow-x-hidden flex flex-col robocomp-page-bg text-robocomp-light-1">
    <HexBackground />

    <AppHeader class="relative z-50" />

    <div class="relative z-10 flex-1 flex flex-col md:px-16 lg:px-28">
      <slot></slot>
    </div>

    <AppFooter class="relative z-20" />
  </div>
</template>
