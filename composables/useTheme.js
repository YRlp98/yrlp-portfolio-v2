import { nextTick } from 'vue'

const THEMES = ['system', 'dark', 'light']
let themeTransition
let themeChange = 0

export const useTheme = () => {
  const nuxtApp = useNuxtApp()
  const theme = useState('theme', () => 'dark')
  const resolvedTheme = useState('resolved-theme', () => 'dark')

  useHead(() => ({
    htmlAttrs: { 'data-theme': resolvedTheme.value },
    meta: [
      { name: 'color-scheme', content: theme.value === 'system' ? 'light dark' : theme.value, tagPriority: 49 },
      { name: 'theme-color', content: resolvedTheme.value === 'light' ? '#f7f9f6' : '#131313', tagPriority: 48 },
    ],
  }))

  const applyTheme = (nextTheme, persist = true, animate = false) => {
    const normalizedTheme = THEMES.includes(nextTheme) ? nextTheme : 'dark'
    const nextResolvedTheme = import.meta.client && normalizedTheme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : normalizedTheme
    const request = import.meta.client ? ++themeChange : 0

    const update = () => {
      if (import.meta.client && request !== themeChange) return
      theme.value = normalizedTheme
      if (!import.meta.client) return

      resolvedTheme.value = nextResolvedTheme
      const root = document.documentElement
      root.dataset.theme = nextResolvedTheme
      root.style.colorScheme = normalizedTheme === 'system' ? 'light dark' : normalizedTheme
      document.querySelector('meta[name="color-scheme"]')?.setAttribute(
        'content', normalizedTheme === 'system' ? 'light dark' : normalizedTheme,
      )
      document.querySelector('meta[name="theme-color"]')?.setAttribute(
        'content', nextResolvedTheme === 'light' ? '#f7f9f6' : '#131313',
      )
      if (persist) {
        try {
          localStorage.setItem('theme', normalizedTheme)
        } catch {
          // Apply the selected theme even when browser storage is blocked.
        }
      }
    }

    if (!import.meta.client) return update()
    themeTransition?.skipTransition()
    themeTransition = undefined
    const root = document.documentElement
    root.removeAttribute('data-theme-transition')
    if (!animate || root.dataset.theme === nextResolvedTheme || !document.startViewTransition
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return update()

    // Snapshotting moving content would crossfade two different positions.
    const isMoving = nuxtApp.$gsap?.isTweening('#main-content, #main-content *')
      || document.getAnimations().some(animation => animation.playState === 'running'
        && animation.effect?.target?.matches?.('.menu__content, .desktop-settings-popover')
        && ['transform', 'translate', 'scale', 'rotate'].includes(animation.transitionProperty))
    if (isMoving) return update()

    root.setAttribute('data-theme-transition', '')
    const cleanup = () => {
      if (request !== themeChange) return
      themeTransition = undefined
      root.removeAttribute('data-theme-transition')
    }
    try {
      const transition = document.startViewTransition(async () => {
        update()
        await nextTick()
        if (request !== themeChange) return
        // Capture final theme colors instead of a half-finished hover/body color transition.
        for (const animation of document.getAnimations()) {
          if (['color', 'background-color', 'border-color', 'fill', 'stroke'].includes(animation.transitionProperty)) {
            animation.finish()
          }
        }
      })
      themeTransition = transition
      // A skipped capture rejects ready, but still applies the requested theme.
      transition.ready.catch(() => {})
      transition.finished.then(cleanup, cleanup)
    } catch {
      cleanup()
      update()
    }
  }

  const initializeTheme = () => {
    if (!import.meta.client) return

    let initialTheme = theme.value
    try {
      initialTheme = localStorage.getItem('theme')
    } catch {
      // Keep the in-memory preference when browser storage is blocked.
    }
    applyTheme(initialTheme, false)
  }

  onMounted(() => {
    initializeTheme()
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const syncSystemTheme = () => applyTheme(theme.value, false)
    const syncStoredTheme = (event) => {
      if (event.key === 'theme' || event.key === null) applyTheme(event.newValue, false)
    }

    systemTheme.addEventListener('change', syncSystemTheme)
    window.addEventListener('storage', syncStoredTheme)
    onBeforeUnmount(() => {
      systemTheme.removeEventListener('change', syncSystemTheme)
      window.removeEventListener('storage', syncStoredTheme)
    })
  })

  return {
    theme: readonly(theme),
    isDark: computed(() => resolvedTheme.value === 'dark'),
    setTheme: nextTheme => applyTheme(nextTheme, true, true),
    initializeTheme,
  }
}
