<template>
  <div class="titleBackground-container" :class="{ 'titleBackground--vertical': vertical }" aria-hidden="true">
    <span :data-title="`<${title}>`"></span>
  </div>
</template>

<script>
export default {
  name: "TitleBackground",
  props: {
    title: {
      type: String,
      required: true,
    },
    vertical: Boolean,
  },
};
</script>

<style lang="scss" scoped>
@mixin vertical-text {
  writing-mode: vertical-rl;
  rotate: 180deg;
  font-size: clamp(2.5rem, 7vw, 6.25rem);
  line-height: 1;
}

.titleBackground-container {
  position: absolute;
  z-index: -1;
  pointer-events: none;

  span {
    display: block;
    &::before { content: attr(data-title); }
    text-transform: uppercase;
    font-size: var(--title-background-font-size, 6.25rem);
    font-weight: 800;
    color: var(--color-title-watermark);
    opacity: 0.18;
    user-select: none;
    white-space: nowrap;
    direction: ltr;
  }
}

.titleBackground--vertical {
  inset-inline: 0;
  top: var(--title-background-top, -4rem);
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  box-sizing: border-box;
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: 1.25rem;

  span {
    @include vertical-text;
  }

  @include mediaQueryMin("md") {
    top: var(--title-background-top, 2rem);
  }
}

:global(html[data-locale="fa"] .titleBackground--vertical) {
  justify-content: flex-start;
}

@media (width < 768px) {
  .titleBackground--mobile-vertical span {
    @include vertical-text;
  }
}
</style>
