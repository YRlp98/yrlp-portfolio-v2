import { beforeEach, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { useTheme } from '../composables/useTheme'
import { mount } from './helpers'

let media
let states
let reducedMotion

beforeEach(() => {
  localStorage.clear()
  states = new Map()
  media = new EventTarget()
  media.matches = false
  reducedMotion = { matches: false }
  vi.stubGlobal('matchMedia', vi.fn(query => query.includes('reduced-motion') ? reducedMotion : media))
  Object.defineProperty(document, 'getAnimations', { value: vi.fn(() => []), writable: true, configurable: true })
  Object.defineProperty(document, 'startViewTransition', { value: undefined, writable: true, configurable: true })
  vi.stubGlobal('useState', (key, initialize) => {
    if (!states.has(key)) states.set(key, ref(initialize()))
    return states.get(key)
  })
  vi.stubGlobal('useHead', vi.fn())
  vi.stubGlobal('useNuxtApp', () => ({ $gsap: { isTweening: () => false } }))
  document.head.innerHTML = '<meta name="color-scheme"><meta name="theme-color">'
})

function mountTheme() {
  let theme
  const view = mount({ setup() { theme = useTheme(); return () => h('div') } })
  return { ...view, theme }
}

it('defaults to dark and persists explicit choices across mounts', () => {
  const first = mountTheme()
  expect(document.documentElement.dataset.theme).toBe('dark')
  first.theme.setTheme('light')
  expect(localStorage.getItem('theme')).toBe('light')
  first.unmount()
  states.clear()
  expect(mountTheme().theme.theme.value).toBe('light')
  expect(document.documentElement.dataset.theme).toBe('light')
})

it('follows system changes only in system mode and removes listeners on unmount', () => {
  const { theme, unmount } = mountTheme()
  theme.setTheme('system')
  media.matches = true
  media.dispatchEvent(new Event('change'))
  expect(theme.isDark.value).toBe(true)
  theme.setTheme('light')
  media.dispatchEvent(new Event('change'))
  expect(theme.isDark.value).toBe(false)
  theme.setTheme('system')
  unmount()
  media.matches = false
  media.dispatchEvent(new Event('change'))
  expect(theme.isDark.value).toBe(true)
})

it('syncs other tabs and still applies choices when storage is blocked', () => {
  const { theme } = mountTheme()
  window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: 'light' }))
  expect(theme.theme.value).toBe('light')
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage blocked') })
  expect(() => theme.setTheme('dark')).not.toThrow()
  expect(document.documentElement.dataset.theme).toBe('dark')
})

function mockTransitions() {
  const transitions = []
  document.startViewTransition = vi.fn(update => {
    let finish
    const transition = {
      update,
      ready: Promise.resolve(),
      finished: new Promise(resolve => { finish = resolve }),
      skipTransition: vi.fn(() => finish()),
      finish: () => finish(),
    }
    transitions.push(transition)
    return transition
  })
  return transitions
}

it('crossfades only explicit changes and keeps persistence and theme metadata synchronized', async () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  expect(transitions).toHaveLength(0)
  theme.setTheme('light')
  expect(transitions).toHaveLength(1)
  expect(document.documentElement.hasAttribute('data-theme-transition')).toBe(true)
  await transitions[0].update()
  expect(theme.theme.value).toBe('light')
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(document.documentElement.style.colorScheme).toBe('light')
  expect(document.querySelector('meta[name="color-scheme"]').content).toBe('light')
  expect(document.querySelector('meta[name="theme-color"]').content).toBe('#f7f9f6')
  expect(localStorage.getItem('theme')).toBe('light')
  transitions[0].finish()
  await nextTick()
  expect(document.documentElement.hasAttribute('data-theme-transition')).toBe(false)
})

it('applies reduced-motion and same-color choices without a view transition', () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  reducedMotion.matches = true
  theme.setTheme('light')
  expect(theme.theme.value).toBe('light')
  reducedMotion.matches = false
  theme.setTheme('system')
  expect(theme.theme.value).toBe('system')
  expect(localStorage.getItem('theme')).toBe('system')
  expect(transitions).toHaveLength(0)
})

it('keeps the latest choice when earlier capture callbacks run late', async () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  theme.setTheme('light')
  const first = transitions[0]
  theme.setTheme('dark')
  expect(first.skipTransition).toHaveBeenCalledOnce()
  await first.update()
  expect(theme.theme.value).toBe('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
  expect(document.documentElement.hasAttribute('data-theme-transition')).toBe(false)
})

it('allows system and other-tab updates to supersede a pending theme animation', async () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  theme.setTheme('light')
  const first = transitions[0]
  window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: 'dark' }))
  await first.update()
  expect(theme.theme.value).toBe('dark')
  expect(transitions).toHaveLength(1)
  expect(document.documentElement.hasAttribute('data-theme-transition')).toBe(false)
})

it('still applies the theme if starting the animation fails', () => {
  document.startViewTransition = vi.fn(() => { throw new Error('Capture unavailable') })
  const { theme } = mountTheme()
  expect(() => theme.setTheme('light')).not.toThrow()
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(document.documentElement.hasAttribute('data-theme-transition')).toBe(false)
})

it('finishes only color transitions before capturing the new theme', async () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  const color = { transitionProperty: 'background-color', finish: vi.fn() }
  const position = { transitionProperty: 'transform', finish: vi.fn() }
  vi.spyOn(document, 'getAnimations').mockReturnValue([color, position])
  theme.setTheme('light')
  await transitions[0].update()
  expect(color.finish).toHaveBeenCalledOnce()
  expect(position.finish).not.toHaveBeenCalled()
  transitions[0].finish()
  await nextTick()
})

it('changes themes directly while page content is moving, avoiding doubled snapshots', () => {
  const transitions = mockTransitions()
  vi.stubGlobal('useNuxtApp', () => ({ $gsap: { isTweening: () => true } }))
  const { theme } = mountTheme()
  theme.setTheme('light')
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(transitions).toHaveLength(0)
})

it('also avoids capturing an unfinished CSS menu transform', () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  vi.spyOn(document, 'getAnimations').mockReturnValue([
    { playState: 'running', transitionProperty: 'transform', effect: { target: Object.assign(document.createElement('div'), { className: 'menu__content' }) } },
  ])
  theme.setTheme('light')
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(transitions).toHaveLength(0)
})

it('allows a theme crossfade while the selected button has hover feedback', async () => {
  const transitions = mockTransitions()
  const { theme } = mountTheme()
  vi.spyOn(document, 'getAnimations').mockReturnValue([
    { playState: 'running', transitionProperty: 'transform', effect: { target: document.createElement('button') } },
  ])
  theme.setTheme('light')
  expect(transitions).toHaveLength(1)
  await transitions[0].update()
  transitions[0].finish()
  await nextTick()
})
