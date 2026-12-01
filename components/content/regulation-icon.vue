<script setup lang="ts">
defineOptions({
  name: 'RegulationIcon'
})

const props = defineProps<{
  src: string
  alt?: string
}>()
</script>

<template>
  <span class="regulation-icon-badge" aria-hidden="true">
    <img :src="props.src" :alt="props.alt ?? ''" loading="lazy" class="regulation-icon-img" />
  </span>
</template>
