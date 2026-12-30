<script setup>
import { nextTick, ref } from 'vue'

defineProps({
  id: { type: String, required: true },
  title: String,
})

const playing = ref(false)
const player = ref(null)

async function play() {
  playing.value = true
  await nextTick()
  player.value?.focus()
}
</script>

<template>
  <button v-if="!playing" type="button" class="video-preview button" @click="play">
    <i class="fa-solid fa-play" aria-hidden="true"></i>
    <span>{{ $t('watchDemo') }}</span>
    <bdi v-if="title">{{ title }}</bdi>
  </button>
  <iframe v-else ref="player" :title="title || $t('watchDemo')"
    :src="`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`"
    allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
</template>

<style scoped>
.video-preview, iframe {
  display: block;
  margin-inline: auto;
  width: min(100%, 48rem);
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: var(--radius-default);
  box-shadow: var(--shadow-card);
}
.video-preview {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 0.75rem;
  background: var(--color-surface);
  font-size: 1.25rem;
}
.video-preview i { color: var(--color-accent); font-size: 2rem; }
.video-preview bdi { color: var(--color-text-muted); font-size: 1rem; }
@media print {
  .video-preview, iframe { display: none; }
}
</style>
