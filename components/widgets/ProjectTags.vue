<script setup>
defineProps({
  tags: { type: Array, required: true },
  linked: Boolean,
})
</script>

<template>
  <span class="projectCard-tags">
    <template v-for="tag in tags" :key="tag.value">
      <NuxtLink v-if="linked" class="tags" :style="{ backgroundColor: tag.color }"
        :to="{ path: $localePath('/projects'), query: { tag: tag.value } }">
        {{ $t(tag.value) }}
      </NuxtLink>
      <span v-else class="tags" :style="{ backgroundColor: tag.color }">{{ $t(tag.value) }}</span>
    </template>
  </span>
</template>

<style scoped>
.projectCard-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8.5px;
}

.tags {
  font-size: 0.875rem;
  color: #000;
  border-radius: var(--radius-default);
  padding: 1px 3px 0;
}

a.tags {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  text-decoration: none;
  transition: transform 0.35s ease;
}

a.tags:hover {
  transform: scale(1.1);
}
</style>
