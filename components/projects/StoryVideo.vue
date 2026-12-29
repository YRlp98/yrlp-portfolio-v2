<script setup>
defineProps({
  id: { type: String, required: true },
  title: String,
})
</script>

<template>
  <iframe loading="lazy" :title="title || $t('watchDemo')"
    :src="`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`"
    allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>
</template>

<style scoped>
iframe {
  display: block;
  margin-inline: auto;
  width: min(100%, 48rem);
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: var(--radius-default);
  box-shadow: var(--shadow-card);
}
@media print {
  iframe { display: none; }
}
</style>
