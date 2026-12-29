<template>
  <img ref="image" :width="width || cover?.width" :height="height || cover?.height"
    :sizes="srcset ? sizes : undefined" :srcset="srcset"
    :src="showPlaceholder ? placeholder : src" :class="{ 'image-placeholder': showPlaceholder }"
    @error="onError" />
</template>

<script setup>
import placeholder from '~/assets/images/image-placeholder.svg?inline'

const props = defineProps({
  src: { type: String, default: '' },
  sizes: String,
  widths: { type: Array, default: () => [400, 640, 800, 1200] },
  width: [Number, String],
  height: [Number, String],
})

const img = useImage()
const { cardImages } = useAppConfig()
const cover = computed(() => cardImages[props.src])
const image = ref(null)
const failed = ref(false)
const retryOriginal = ref(false)
const showPlaceholder = computed(() => failed.value || !props.src)
const srcset = computed(() => {
  const source = cover.value?.path || props.src
  const originalWidth = cover.value?.width || props.width
  if (!props.sizes || !originalWidth || retryOriginal.value) return
  if (!cover.value && !/^\/images\/.*\.(webp|jpe?g|png)$/i.test(source)) return
  // Re-encoding near the source size can make optimized screenshots larger.
  const widths = props.widths.filter(width => width <= originalWidth * 0.8)
  if (cover.value) widths.push(Math.min(originalWidth, 1200))
  if (!widths.length) return
  const variants = widths.map(width => `${img(source, { width, format: 'webp', quality: 92 })} ${width}w`)
  if (!cover.value) variants.push(`${props.src} ${originalWidth}w`)
  return variants.join(', ')
})

function onError() {
  if (srcset.value) retryOriginal.value = true
  else failed.value = true
}

watch(() => props.src, () => {
  retryOriginal.value = false
  failed.value = false
})

onMounted(() => {
  // A cached failure can happen before hydration attaches the error listener.
  if (image.value.complete && image.value.naturalWidth === 0) onError()
})
</script>

<style scoped>
.image-placeholder {
  background-color: var(--color-surface-elevated);
  object-fit: scale-down !important;
}
</style>
