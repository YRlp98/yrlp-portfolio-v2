<script setup>
import { inject } from 'vue'

defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
  title: String,
  width: [Number, String],
  height: [Number, String],
})
const enlarge = inject('enlargeProjectImage')
</script>

<template>
  <button class="story-image button media-button" type="button" aria-haspopup="dialog"
    :aria-label="$t('enlargeImage', { image: alt || title })"
    @click="enlarge([{ src, alt, caption: title || alt }])">
    <AppImage :src="src" :alt="alt" :width="width" :height="height" sizes="(min-width: 1280px) 1200px, 100vw" loading="lazy" />
  </button>
</template>

<style scoped>
.story-image { margin-top: 1rem; }
img { display: block; width: 100%; height: auto; border-radius: inherit; }
</style>
