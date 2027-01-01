<script setup>
import IconBackground from '~/components/backgrounds/IconBackground.vue'

const { error } = defineProps({ error: { type: Object, required: true } })
useTheme()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const home = computed(() => localePath('/'))
const direction = computed(() => locale.value === 'fa' ? 'rtl' : 'ltr')

useHead(() => ({
  title: `${t('errorPage.heading')} ${error.statusCode} | YRlp`,
  htmlAttrs: { lang: locale.value, dir: direction.value },
  meta: [{ name: 'robots', content: 'noindex' }],
}))

function goBack() {
  if (window.history.length > 1) {
    window.history.back()
  } else {
    clearError({ redirect: home.value })
  }
}
</script>

<template>
  <main class="terminal">
    <IconBackground class="backdrop" />
    <div class="default-margin">
      <h1>
        <i class="fa-solid fa-terminal" aria-hidden="true"></i>
        <span>{{ t('errorPage.heading') }} <bdi>{{ error.statusCode }}</bdi></span>
      </h1>
      <p>{{ t(error.statusCode === 404 ? 'errorPage.missing' : 'errorPage.failed') }}</p>
      <div class="actions">
        <button class="button action-button" type="button" @click="goBack">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          <span>{{ t('errorPage.back') }}</span>
        </button>
        <a class="button action-button" :href="home">
          <img src="/images/yr-logo-transparent.svg" width="28" height="17" alt="">
          <span>{{ t('errorPage.home') }}</span>
        </a>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* CRT effect inspired by https://codepen.io/robinselmer/pen/vJjbOZ */
.terminal {
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding-block: 3rem;
  text-align: center;
  background: var(--color-section-surface);
}

.terminal .backdrop {
  z-index: 0;
  mask-image: radial-gradient(ellipse, transparent 20%, black 78%);
}

.default-margin {
  position: relative;
}

.terminal::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(transparent, var(--color-border) 2px, transparent 4px);
  opacity: 0.4;
}

@media (prefers-reduced-motion: no-preference) {
  .terminal::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      transparent,
      color-mix(in srgb, var(--color-accent) 6%, transparent) 95%,
      color-mix(in srgb, var(--color-accent) 18%, transparent) 97%,
      transparent 98%
    );
    animation: scan 7.5s linear infinite;
  }

  h1::after {
    animation: blink 1.2s steps(2, jump-none) infinite;
  }
}

@keyframes blink {
  to { opacity: 0; }
}

@keyframes scan {
  from { transform: translateY(-100%); }
  35%, to { transform: translateY(100%); }
}

h1, .actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

h1 {
  font-size: clamp(2.25rem, 7vw, 4rem);
  line-height: 1.2;
}

h1 i {
  font-size: 0.7em;
}

h1 i, bdi {
  color: var(--color-accent);
  text-shadow: 0 0 0.4em color-mix(in srgb, currentColor 35%, transparent);
}

h1::after {
  content: '';
  width: 0.26em;
  height: 0.68em;
  margin-inline-start: -0.12em;
  background: var(--color-accent);
}

p {
  max-width: 30em;
  margin: 1.5rem auto 2rem;
  font-size: 1.1875rem;
  line-height: 1.65;
  text-wrap: balance;
}

.actions {
  flex-wrap: wrap;
  align-items: stretch;
}

.action-button {
  box-sizing: border-box;
  min-height: 3.125rem;
  background: var(--color-bg);
  justify-content: center;
}

h1 span, .actions span {
  text-box: trim-both cap alphabetic;
}

:dir(rtl) span {
  text-box-edge: ex alphabetic;
}

:dir(rtl) .fa-arrow-left {
  scale: -1 1;
}

@media (width < 480px) {
  .actions {
    flex-direction: column;
  }
}
</style>
