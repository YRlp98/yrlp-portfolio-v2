<script setup>
defineOptions({ inheritAttrs: false })
defineProps({ href: String })
</script>

<template>
  <a v-bind="$attrs" :href="href" :target="/^https?:/i.test(href) ? '_blank' : undefined"
    rel="noopener noreferrer"><slot /></a>
</template>
