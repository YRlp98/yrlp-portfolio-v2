import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import IconBackground from '../components/backgrounds/IconBackground.vue'
import { mount } from './helpers'

let motion
let visibility
let resize
let hidden
const bounds = { x: 0, y: 0, left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  vi.spyOn(Math, 'random').mockReturnValue(0)
  motion = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => motion)
  hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  Object.defineProperty(document, 'fonts', { value: { load: vi.fn(() => Promise.resolve()) }, configurable: true })
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { this.callback = callback; this.disconnect = vi.fn(); visibility = this }
    observe() {}
  })
  vi.stubGlobal('ResizeObserver', class {
    constructor() { this.disconnect = vi.fn(); resize = this }
    observe() {}
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
    if (this.tagName !== 'I') return bounds
    const left = this === this.parentElement.firstElementChild ? -200 : 100
    return { ...bounds, x: left, left, right: left + 50, top: 100, bottom: 150, width: 50, height: 50 }
  })
})
afterEach(() => vi.useRealTimers())

async function renderBackground() {
  const view = mount(IconBackground)
  await nextTick()
  await vi.advanceTimersByTimeAsync(32)
  visibility.callback([{ isIntersecting: true }])
  return view
}

it('waits quietly, highlights one visible icon, then fades back before the next interval', async () => {
  const { element } = await renderBackground()
  await vi.advanceTimersByTimeAsync(3999)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(0)
  await vi.advanceTimersByTimeAsync(1)
  const active = element.querySelectorAll('.is-highlighted')
  expect(active).toHaveLength(1)
  expect(active[0].getBoundingClientRect().left).toBeGreaterThan(0)
  await vi.advanceTimersByTimeAsync(1400)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(0)
  await vi.advanceTimersByTimeAsync(3999)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(0)
  await vi.advanceTimersByTimeAsync(1)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(1)
})

it('moves the glow to the last tapped icon and resumes automatic highlights', async () => {
  const { element } = await renderBackground()
  const [, first, second] = element.querySelectorAll('i')
  await vi.advanceTimersByTimeAsync(4000)
  first.click()
  await vi.advanceTimersByTimeAsync(700)
  second.click()
  await vi.advanceTimersByTimeAsync(700)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(1)
  expect(element.querySelector('.is-highlighted')).toBe(second)
  await vi.advanceTimersByTimeAsync(700)
  expect(element.querySelector('.is-highlighted')).toBeNull()
  await vi.advanceTimersByTimeAsync(4000)
  expect(element.querySelector('.is-highlighted')).toBe(first)
})

it('allows taps with reduced motion while keeping automatic highlights off', async () => {
  const { element } = await renderBackground()
  motion.matches = true
  motion.dispatchEvent(new Event('change'))
  const icon = element.querySelector('i')
  icon.click()
  expect(element.querySelector('.is-highlighted')).toBe(icon)
  await vi.advanceTimersByTimeAsync(8000)
  expect(element.querySelector('.is-highlighted')).toBeNull()
})

it('uses the long end of the random pause without making highlights frequent', async () => {
  const { element } = await renderBackground()
  vi.mocked(Math.random).mockReturnValue(0.999)
  visibility.callback([{ isIntersecting: true }])
  await vi.advanceTimersByTimeAsync(7995)
  expect(element.querySelector('.is-highlighted')).toBeNull()
  await vi.advanceTimersByTimeAsync(1)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(1)
})

it('clears the effect when offscreen, including when reading mode hides the background', async () => {
  const { element } = await renderBackground()
  await vi.advanceTimersByTimeAsync(4000)
  visibility.callback([{ isIntersecting: false }])
  expect(element.querySelector('.is-highlighted')).toBeNull()
  expect(vi.getTimerCount()).toBe(0)
  await vi.advanceTimersByTimeAsync(30000)
  expect(element.querySelector('.is-highlighted')).toBeNull()
  visibility.callback([{ isIntersecting: true }])
  await vi.advanceTimersByTimeAsync(4000)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(1)
})

it('honors reduced motion initially and when the preference changes', async () => {
  motion.matches = true
  const { element } = await renderBackground()
  await vi.advanceTimersByTimeAsync(30000)
  expect(element.querySelector('.is-highlighted')).toBeNull()
  expect(vi.getTimerCount()).toBe(0)
  motion.matches = false
  motion.dispatchEvent(new Event('change'))
  await vi.advanceTimersByTimeAsync(4000)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(1)
  motion.matches = true
  motion.dispatchEvent(new Event('change'))
  expect(element.querySelector('.is-highlighted')).toBeNull()
  expect(vi.getTimerCount()).toBe(0)
})

it('pauses in a hidden tab and resumes with a fresh quiet interval', async () => {
  const { element } = await renderBackground()
  await vi.advanceTimersByTimeAsync(4000)
  hidden.mockReturnValue(true)
  document.dispatchEvent(new Event('visibilitychange'))
  expect(element.querySelector('.is-highlighted')).toBeNull()
  expect(vi.getTimerCount()).toBe(0)
  hidden.mockReturnValue(false)
  document.dispatchEvent(new Event('visibilitychange'))
  await vi.advanceTimersByTimeAsync(3999)
  expect(element.querySelector('.is-highlighted')).toBeNull()
  await vi.advanceTimersByTimeAsync(1)
  expect(element.querySelectorAll('.is-highlighted')).toHaveLength(1)
})

it('disconnects observers, listeners and timers on unmount', async () => {
  const { element, unmount } = await renderBackground()
  await vi.advanceTimersByTimeAsync(4000)
  unmount()
  expect(visibility.disconnect).toHaveBeenCalledOnce()
  expect(resize.disconnect).toHaveBeenCalledOnce()
  motion.dispatchEvent(new Event('change'))
  visibility.callback([{ isIntersecting: true }])
  document.dispatchEvent(new Event('visibilitychange'))
  expect(vi.getTimerCount()).toBe(0)
  expect(element.querySelector('.is-highlighted')).toBeNull()
})

it('does not start an effect if unmounted while waiting for fonts', async () => {
  let resolveFonts
  const fontsReady = new Promise(resolve => { resolveFonts = resolve })
  document.fonts.load.mockReturnValue(fontsReady)
  const { unmount } = mount(IconBackground)
  await nextTick()
  unmount()
  resolveFonts()
  await vi.advanceTimersByTimeAsync(100)
  expect(vi.getTimerCount()).toBe(0)
})
