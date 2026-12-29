import { beforeEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import AppImage from '../components/AppImage.vue'
import { mount } from './helpers'

beforeEach(() => {
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
})

it('recovers from image errors and retries when the source changes', async () => {
  const { element, props } = mount(AppImage, { src: '/first.webp', alt: 'Project preview', width: 200, loading: 'lazy' })
  const image = element.querySelector('img')
  expect(image.getAttribute('src')).toBe('/first.webp')
  image.dispatchEvent(new Event('error'))
  await nextTick()
  const fallback = image.getAttribute('src')
  expect(fallback).toMatch(/^data:image\/svg\+xml/)
  expect(image.alt).toBe('Project preview')
  expect(image.width).toBe(200)
  expect(image.getAttribute('loading')).toBe('lazy')
  image.dispatchEvent(new Event('error'))
  await nextTick()
  expect(image.getAttribute('src')).toBe(fallback)
  props.src = '/replacement.webp'
  await nextTick()
  expect(image.getAttribute('src')).toBe('/replacement.webp')
  expect(image.classList.contains('image-placeholder')).toBe(false)
})

it('offers smaller local variants and retries the original before using the placeholder', async () => {
  const { element, props } = mount(AppImage, {
    src: '/images/projects/cover.webp', width: 640, height: 360, sizes: '50vw',
  })
  const image = element.querySelector('img')
  expect(image.getAttribute('srcset')).toBe('/_ipx/w_400/images/projects/cover.webp 400w, /images/projects/cover.webp 640w')
  expect(image.getAttribute('sizes')).toBe('50vw')
  image.dispatchEvent(new Event('error'))
  await nextTick()
  expect(image.hasAttribute('srcset')).toBe(false)
  expect(image.getAttribute('src')).toBe(props.src)
  image.dispatchEvent(new Event('error'))
  await nextTick()
  expect(image.getAttribute('src')).toMatch(/^data:image\/svg\+xml/)
  props.src = 'https://example.org/cover.webp'
  await nextTick()
  expect(image.hasAttribute('srcset')).toBe(false)
  expect(image.getAttribute('src')).toBe(props.src)
})

it('uses generated covers for build-time posts and direct URLs for live posts', async () => {
  const src = 'https://files.virgool.ir/cover.png'
  const cardImages = { [src]: { path: '/covers/article.png', width: 800, height: 450 } }
  vi.stubGlobal('useAppConfig', () => ({ cardImages }))
  const { element, props } = mount(AppImage, { src, sizes: '50vw' })
  const image = element.querySelector('img')
  expect(image.getAttribute('srcset')).toContain('/_ipx/w_400/covers/article.png 400w')
  expect(image.getAttribute('src')).toBe(src)
  expect(image.width).toBe(800)
  props.src = 'https://files.virgool.ir/new.png'
  await nextTick()
  expect(image.hasAttribute('srcset')).toBe(false)
  expect(image.hasAttribute('width')).toBe(false)
  expect(image.getAttribute('src')).toBe(props.src)
})

it('handles an empty source and a failure cached before hydration', async () => {
  const empty = mount(AppImage).element.querySelector('img')
  expect(empty.getAttribute('src')).toMatch(/^data:image\/svg\+xml/)
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0)
  const cached = mount(AppImage, { src: '/cached-failure.webp' }).element.querySelector('img')
  await nextTick()
  expect(cached.getAttribute('src')).toMatch(/^data:image\/svg\+xml/)
})
