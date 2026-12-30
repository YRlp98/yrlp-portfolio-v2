<template>
  <div v-if="!initialLoadComplete" class="app-loader">
    <div class="app-loader__content">
      <AppImage class="app-loader__logo" src="/images/yr-logo-transparent.svg" alt="" width="136" height="81" />

      <div class="app-loader__identity" dir="ltr" aria-hidden="true">
        <span>YRLP</span>
        <span class="app-loader__separator"></span>
        <span>PORTFOLIO</span>
      </div>

      <p class="app-loader__label" role="status">{{ $t("loading") }}</p>
    </div>
  </div>
</template>

<script setup>
const nuxtApp = useNuxtApp();
const initialLoadComplete = useState("initial-page-loader-complete", () => false);
let removeReadyHook;
let removeErrorHook;

function finishLoading() {
  window.clearTimeout(window.__yrlpLoaderTimeout);
  document.documentElement.removeAttribute("data-initial-loading");
  initialLoadComplete.value = true;
  removeReadyHook?.();
  removeErrorHook?.();
}

onMounted(() => {
  if (initialLoadComplete.value) return;

  removeErrorHook = nuxtApp.hook("app:error", finishLoading);
  if (nuxtApp.isHydrating) {
    removeReadyHook = nuxtApp.hook("app:suspense:resolve", finishLoading);
  } else {
    finishLoading();
  }
});

onBeforeUnmount(finishLoading);
</script>

<style lang="scss" scoped>
.app-loader {
  --loader-ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

  position: fixed;
  inset: 0;
  z-index: 9999;
  display: none;
  place-items: center;
  box-sizing: border-box;
  padding: 24px;
  overflow: hidden;
  color: var(--color-text);
  background-color: var(--color-surface);
  isolation: isolate;

  // Show the splash only until the server-rendered page is available.
  html[data-initial-loading]:not(:has(#main-content h1)) & {
    display: grid;
  }

  &::before {
    content: "";
    position: absolute;
    width: min(72vw, 560px);
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle,
        color-mix(in srgb, var(--color-accent) 9%, transparent),
        transparent 68%);
    transform: scale(1);
    pointer-events: none;
  }
}

.app-loader__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(280px, calc(100vw - 48px));
}

.app-loader__logo {
  display: block;
  width: 108px;
  height: auto;
  filter: drop-shadow(0 12px 28px color-mix(in srgb, var(--color-accent) 22%, transparent));
  animation: loader-breathe 1.1s var(--loader-ease-in-out) infinite alternate;
}

.app-loader__identity {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
  color: var(--color-text-muted);
  font-family: "Courier New", Courier, monospace;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.app-loader__separator {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background-color: var(--color-accent);
}

.app-loader__label {
  margin-top: 12px;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  line-height: 1.5;
}

@keyframes loader-breathe {
  from {
    opacity: 0.78;
    transform: scale(0.97);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-loader__logo {
    transform: none;
    animation: loader-fade 1.1s linear infinite alternate;
  }
}

@keyframes loader-fade {
  from {
    opacity: 0.72;
  }

  to {
    opacity: 1;
  }
}
</style>