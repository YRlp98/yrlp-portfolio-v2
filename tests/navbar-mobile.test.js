import { beforeEach, expect, it, vi } from 'vitest'
import { h, nextTick, reactive, ref } from 'vue'
import NavbarMobile from '../components/NavbarMobile.vue'
import { mount } from './helpers'

vi.mock('../components/widgets/SettingsMenu.vue', () => ({
  default: { emits: ['close'], render() { return h('button', { onClick: () => this.$emit('close') }, 'Close settings') } },
}))
let locale
beforeEach(() => {
  locale = ref('en')
  vi.stubGlobal('useI18n', () => ({ locale }))
})
const component = {
  ...NavbarMobile,
  components: {
    ...NavbarMobile.components,
    NuxtLink: { props: ['to'], render() { return h('a', { href: this.to }, this.$slots.default?.()) } },
  },
}
function renderMenu() {
  const route = reactive({ path: '/', hash: '', fullPath: '/' })
  const result = mount(component, {}, { $localePath: path => path, $route: route })
  const dialog = result.element.querySelector('dialog')
  const show = vi.fn(() => dialog.setAttribute('open', ''))
  const close = vi.fn(() => { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')) })
  Object.defineProperty(dialog, 'showModal', { value: show, configurable: true })
  Object.defineProperty(dialog, 'close', { value: close, configurable: true })
  let settle
  const finished = new Promise(resolve => { settle = resolve })
  Object.defineProperty(dialog, 'getAnimations', { value: vi.fn(() => [{ finished }]), configurable: true })
  const trigger = result.element.querySelector('.menu__trigger')
  trigger.click()
  return { ...result, dialog, trigger, show, close, settle, route }
}
async function finishExit(menu) {
  menu.settle()
  await Promise.resolve()
  await Promise.resolve()
  await nextTick()
}

it('opens a native modal and retains it until the close-button exit completes', async () => {
  const menu = renderMenu()
  await nextTick()
  expect(menu.show).toHaveBeenCalledOnce()
  expect(menu.trigger.getAttribute('aria-expanded')).toBe('true')
  expect(menu.dialog.hasAttribute('data-closing')).toBe(false)
  menu.dialog.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }))
  expect(menu.dialog.hasAttribute('data-closing')).toBe(true)
  expect(menu.close).not.toHaveBeenCalled()
  expect(menu.dialog.open).toBe(true)
  await finishExit(menu)
  expect(menu.close).toHaveBeenCalledOnce()
  expect(menu.trigger.getAttribute('aria-expanded')).toBe('false')
  expect(menu.dialog.hasAttribute('data-closing')).toBe(false)
})

it('routes platform dismissal through the same exit animation', async () => {
  const menu = renderMenu()
  const cancel = new Event('cancel', { cancelable: true })
  menu.dialog.dispatchEvent(cancel)
  expect(cancel.defaultPrevented).toBe(true)
  expect(menu.close).not.toHaveBeenCalled()
  await finishExit(menu)
  expect(menu.close).toHaveBeenCalledOnce()
})

it('ignores duplicate close requests and can reverse an unfinished exit', async () => {
  const menu = renderMenu()
  menu.dialog.querySelector('a').click()
  menu.dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
  expect(menu.dialog.getAnimations).toHaveBeenCalledOnce()
  menu.trigger.click()
  expect(menu.dialog.hasAttribute('data-closing')).toBe(false)
  await finishExit(menu)
  expect(menu.close).not.toHaveBeenCalled()
  expect(menu.dialog.open).toBe(true)
})

it('ignores route changes before the menu dialog mounts', async () => {
  await expect(NavbarMobile.methods.closeMenu.call({ $refs: {} })).resolves.toBeUndefined()
})

it('closes through settings and route changes in either language', async () => {
  locale.value = 'fa'
  const menu = renderMenu()
  expect(menu.element.querySelector('.hamburger-menu').getAttribute('dir')).toBe('rtl')
  menu.dialog.querySelector('.menu__settings').click()
  await finishExit(menu)
  expect(menu.close).toHaveBeenCalledOnce()
  menu.trigger.click()
  menu.route.fullPath = '/projects'
  await nextTick()
  await finishExit(menu)
  expect(menu.close).toHaveBeenCalledTimes(2)
})

it('releases the modal and invalidates an unfinished exit when unmounted', async () => {
  const menu = renderMenu()
  menu.dialog.querySelector('a').click()
  menu.unmount()
  expect(menu.close).toHaveBeenCalledOnce()
  await finishExit(menu)
  expect(menu.close).toHaveBeenCalledOnce()
})
