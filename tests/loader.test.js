import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderToString } from 'vue/server-renderer'
import { createSSRApp, nextTick, ref } from 'vue'
import AppLoader from '../components/AppLoader.vue'
import AppImage from '../components/AppImage.vue'
import { initialLoaderScript } from '../utils/initial-loader.js'
import { mount } from './helpers'

let hooks
let nuxtApp

beforeEach(() => {
  vi.useFakeTimers()
  hooks = new Map()
  nuxtApp = { isHydrating: true, hook(name, callback) {
    hooks.set(name, callback)
    return () => hooks.delete(name)
  } }
  const state = new Map()
  vi.stubGlobal('useState', (key, init) => {
    if (!state.has(key)) state.set(key, ref(init()))
    return state.get(key)
  })
  vi.stubGlobal('useNuxtApp', () => nuxtApp)
  document.documentElement.removeAttribute('data-initial-loading')
  document.body.innerHTML = '<main id="main-content">Portfolio content</main>'
})

afterEach(() => {
  document.documentElement.removeAttribute('data-initial-loading')
  vi.useRealTimers()
})

it('includes the loader in the initial HTML before hydration, without removing page content', async () => {
  const app = createSSRApp(AppLoader)
  app.component('AppImage', AppImage)
  app.config.globalProperties.$t = key => key
  const html = await renderToString(app)
  expect(html).toContain('class="app-loader"')
  expect(html).toContain('role="status"')
  expect(html).not.toContain('<progress')
  expect(document.querySelector('main').textContent).toBe('Portfolio content')
})

it('activates in the head and dismisses immediately when hydration finishes', async () => {
  new Function(initialLoaderScript)()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(true)
  const { element } = mount(AppLoader)
  await nextTick()
  expect(element.querySelector('[role="status"]').textContent).toBe('Loading')
  expect(hooks.has('page:loading:start')).toBe(false)
  expect(hooks.has('page:loading:end')).toBe(false)
  // Unrelated resources finishing must not end application startup.
  window.dispatchEvent(new Event('load'))
  expect(element.querySelector('.app-loader')).not.toBeNull()
  hooks.get('app:suspense:resolve')()
  await nextTick()
  expect(element.querySelector('.app-loader')).toBeNull()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  expect(vi.getTimerCount()).toBe(0)
  expect(hooks.size).toBe(0)
})

it('reveals prerendered content after five seconds if the application never starts', async () => {
  new Function(initialLoaderScript)()
  await vi.advanceTimersByTimeAsync(4999)
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(true)
  await vi.advanceTimersByTimeAsync(1)
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  expect(document.querySelector('main').textContent).toBe('Portfolio content')
})

it('never reactivates the overlay when the head bootstrap is blocked', async () => {
  const { element } = mount(AppLoader)
  await nextTick()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  hooks.get('app:suspense:resolve')()
  await nextTick()
  expect(element.querySelector('.app-loader')).toBeNull()
})

it('does not replay after navigation or a layout remount', async () => {
  new Function(initialLoaderScript)()
  const first = mount(AppLoader)
  hooks.get('app:suspense:resolve')()
  await nextTick()
  first.unmount()
  const second = mount(AppLoader)
  await nextTick()
  expect(second.element.querySelector('.app-loader')).toBeNull()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  expect(hooks.size).toBe(0)
})

it('dismisses immediately if hydration has already finished', async () => {
  new Function(initialLoaderScript)()
  nuxtApp.isHydrating = false
  const { element } = mount(AppLoader)
  await nextTick()
  expect(element.querySelector('.app-loader')).toBeNull()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  expect(vi.getTimerCount()).toBe(0)
})

it('reveals content and cleans up hooks on startup errors or unmount', async () => {
  new Function(initialLoaderScript)()
  const { element, unmount } = mount(AppLoader)
  hooks.get('app:error')()
  await nextTick()
  expect(element.querySelector('.app-loader')).toBeNull()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  expect(hooks.size).toBe(0)
  expect(vi.getTimerCount()).toBe(0)
  unmount()
})

it('cleans up an unfinished initial load when unmounted', () => {
  new Function(initialLoaderScript)()
  const { unmount } = mount(AppLoader)
  unmount()
  expect(document.documentElement.hasAttribute('data-initial-loading')).toBe(false)
  expect(hooks.size).toBe(0)
  expect(vi.getTimerCount()).toBe(0)
})
