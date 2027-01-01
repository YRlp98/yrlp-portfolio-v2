import { beforeEach, expect, it, vi } from 'vitest'
import { h, nextTick, reactive, ref, Suspense } from 'vue'
import { createI18n } from 'vue-i18n'
import en from '../i18n/en.json'
import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import MDCRenderer from '@nuxtjs/mdc/runtime/components/MDCRenderer.vue'
import { fromHast, toHast } from 'minimark/hast'
import ProjectCard from '../components/widgets/ProjectCard.vue'
import ProjectDetail from '../components/projects/ProjectDetail.vue'
import ProjectList from '../pages/projects/index.vue'
import projects from '../data/projects.json'
import { useDirection } from '../composables/useDirection'
import { mount } from './helpers'

const lunelio = projects.find(project => project.slug === 'lunelio')
const surveys = projects.find(project => project.slug === '365-surveys')

async function parseArticle(markdown) {
  const { body, excerpt, data } = await parseMarkdown(markdown)
  return { body: fromHast(body), description: data.description, meta: { ...data, excerpt: excerpt && fromHast(excerpt) } }
}

const sources = import.meta.glob('../content/projects/*/*.md', { eager: true, query: '?raw', import: 'default' })
const articles = {}
for (const [path, source] of Object.entries(sources)) {
  articles[path.split('/').slice(-2).join('/')] = await parseArticle(source)
}

const components = {
  ContentRenderer: {
    props: ['value', 'components', 'prose'],
    render() {
      return h(MDCRenderer, { body: toHast(this.value), components: this.components, prose: this.prose })
    },
  },
  AppImage: { render: () => h('img') },
}
const globals = { $localePath: path => `/fa${path}` }

beforeEach(() => {
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
  // Keep video embeds offline while testing their URLs and layout.
  const createElement = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation((tag, options) => {
    const element = createElement(tag, options)
    if (tag === 'iframe') element.srcdoc = '<p>Video</p>'
    return element
  })
})

it('opens localized detail pages in place and keeps other projects external', () => {
  const card = { ...ProjectCard, components }
  for (const project of [lunelio, surveys]) {
    const internal = mount(card, { project }, globals).element.querySelector('a')
    expect(internal.getAttribute('href')).toBe(`/fa/projects/${project.slug}`)
    expect(internal.hasAttribute('target')).toBe(false)
  }

  const project = projects.find(item => !item.slug)
  const external = mount(card, { project }, globals).element.querySelector('a')
  expect(external.getAttribute('href')).toBe(project.link)
  expect(external.target).toBe('_blank')
})

async function mountDetail(language = 'fa', project = lunelio, article = articles[`${project.slug}/${language}.md`]) {
  vi.stubGlobal('useI18n', () => ({ locale: ref(language) }))
  vi.stubGlobal('useDirection', useDirection)
  const detail = {
    ...ProjectDetail,
    components: { ...components, WidgetsProjectCard: { ...ProjectCard, components } },
  }
  const { promise, resolve } = Promise.withResolvers()
  const { element } = mount({
    render: () => h(Suspense, { onResolve: resolve }, { default: () => h(detail, { project, article }) }),
  }, {}, globals)
  await promise
  return element
}

it.each(projects.filter(project => project.slug))('has localized articles and screenshot captions for $slug', project => {
  for (const language of ['en', 'fa']) {
    const article = articles[`${project.slug}/${language}.md`]
    expect(article?.description).toBeTruthy()
    expect(article.body.value.length).toBeGreaterThan(0)
    for (const { key } of project.screenshots ?? []) {
      expect(article.meta.screenshots?.[key]?.alt).toBeTruthy()
      expect(article.meta.screenshots?.[key]?.caption).toBeTruthy()
    }
  }
})

it.each([lunelio, surveys])('uses the card tags and colors for $slug in the Type row', async project => {
  const card = mount({ ...ProjectCard, components }, { project }, globals).element
  const facts = (await mountDetail('en', project)).querySelector('.facts')
  expect(facts.textContent).not.toContain('Yousef Roshandel')
  const badges = root => [...root.querySelectorAll('.tags')].map(tag => [tag.textContent, tag.style.backgroundColor])
  expect(badges(facts)).toHaveLength(project.tags.length)
  expect(badges(facts)).toEqual(badges(card))
  expect(card.querySelector('a.tags')).toBeNull()
  expect([...facts.querySelectorAll('a.tags')].map(tag => tag.getAttribute('href')))
    .toEqual(project.tags.map(tag => `/fa/projects?tag=${tag.value}`))
})

it('filters projects by the URL tag and clears only that filter for All', async () => {
  vi.stubGlobal('useI18n', () => ({ locale: ref('en') }))
  vi.stubGlobal('useDirection', useDirection)
  vi.stubGlobal('useSiteSeo', vi.fn())
  const $route = reactive({ query: { tag: 'Media', source: 'portfolio' } })
  const $router = { push: vi.fn() }
  const { t, n } = createI18n({ legacy: false, locale: 'en', messages: { en } }).global
  const { element } = mount(ProjectList, {}, { ...globals, $route, $router, $n: n, $t: t })
  const count = () => element.querySelector('.projects-cards + output').textContent
  const titles = () => [...element.querySelectorAll('.projectCard-info h2')].map(title => title.textContent)
  const active = () => element.querySelector('.filter [aria-pressed="true"]').textContent.trim()
  expect(active()).toBe('Media')
  expect(count()).toBe(`${titles().length} projects`)
  expect(titles()).toEqual(projects.filter(p => p.tags.some(t => t.value === 'Media')).map(p => p.title))
  element.querySelector('.filter button').click()
  expect($router.push).toHaveBeenCalledWith({ query: { source: 'portfolio', tag: undefined } })
  $route.query.tag = 'unknown'
  await nextTick()
  expect(active()).toBe('All')
  expect(titles()).toHaveLength(projects.length)
  expect(count()).toBe(`${projects.length} projects`)
})

it('loads the demo only after activation and shows it before similar projects', async () => {
  const element = await mountDetail()
  const sections = element.querySelectorAll('article > section')
  expect(element.querySelector('.details h2').textContent.trim()).toBe('About the project')
  expect([...sections].map(section => section.className)).toEqual(['details', 'gallery', 'similar'])
  expect(element.querySelector('.story iframe')).toBeNull()
  element.querySelector('.story .video-preview').click()
  await nextTick()
  expect(element.querySelector('.story iframe').src).toBe('https://www.youtube-nocookie.com/embed/x3gZU8NNUTI?autoplay=1')

  const allProjects = element.querySelector('.similar .projects-cards + a')
  expect(allProjects.textContent).toBe('See all projects')
  expect(allProjects.getAttribute('href')).toBe('/fa/projects')
  const cards = [...element.querySelectorAll('.similar .projects-cards a')]
  expect(new Set(cards.map(card => card.href)).size).toBe(3)
  expect(cards).toHaveLength(3)
  const tags = lunelio.tags.map(tag => tag.value)
  for (const card of cards) {
    const project = projects.find(item => item.link === card.href)
    expect(project).not.toBe(lunelio)
    expect(project.tags.some(tag => tags.includes(tag.value))).toBe(true)
    expect(card.querySelector('img').getAttribute('src')).toBe(project.image)
  }
})

it('renders Markdown formatting and shows the overview only once', async () => {
  const article = await parseArticle(`Opening paragraph.

<!--more-->

### Details

1. **Bold** and *italic*
2. [Project](https://example.com/)

- A bullet

> A quotation

| Column |
| --- |
| Value |

~~~js
const count = 1
~~~`)
  const page = await mountDetail('en', lunelio, article)
  const story = page.querySelector('.story')
  expect(page.querySelector('.prose').textContent).toBe('Opening paragraph.')
  expect(story.textContent).not.toContain('Opening paragraph.')
  for (const selector of ['h3', 'ol strong', 'ol em', 'ul li', 'blockquote', 'table td', 'pre code']) {
    expect(story.querySelector(selector), selector).toBeTruthy()
  }
  expect(story.querySelector('a').href).toBe('https://example.com/')
  expect(story.querySelector('a').target).toBe('_blank')
})

it('keeps inline images in the order of the surrounding text', async () => {
  const article = await parseArticle('Overview\n\n<!--more-->\n\n![first](/a.png)\n\nExample\n\n![second](/b.png)')
  const story = (await mountDetail('en', surveys, article)).querySelector('.story')
  expect(story.querySelector('.story-image .fa-expand')).toBeNull()
  expect([...story.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual(['/a.png', '/b.png'])
  expect(story.children[1].textContent).toBe('Example')
})

it('supports multiple videos without a screenshot gallery or desktop preview', async () => {
  const article = await parseArticle('::youtube{id="first"}\n::\n\nExample\n\n::youtube{id="second"}\n::')
  const page = await mountDetail('en', { ...surveys, screenshots: undefined }, article)
  expect(page.querySelector('.gallery, .story-image')).toBeNull()
  const buttons = page.querySelectorAll('.prose .video-preview')
  expect(buttons).toHaveLength(2)
  buttons[1].click()
  await nextTick()
  expect(page.querySelectorAll('.prose iframe')).toHaveLength(1)
  expect(page.querySelector('iframe').src).toBe('https://www.youtube-nocookie.com/embed/second?autoplay=1')
})

it('shows the 365 Surveys website details, gallery and three other web design projects', async () => {
  const element = await mountDetail('en', surveys)
  expect(element.querySelector('iframe')).toBeNull()
  expect(element.querySelector('h1').textContent).toBe('365 Surveys')
  const links = [...element.querySelectorAll('.actions a')]
  expect(links.map(link => [link.textContent.trim(), link.href])).toEqual([
    ['Live site', surveys.website],
    ['GitHub', surveys.github],
    ['Dribbble', surveys.link],
  ])
  expect(element.querySelector('.version')).toBeNull()
  const client = element.querySelector('.facts a.fact-link')
  expect(client.textContent.trim()).toBe('Fewzed Ltd')
  expect(client.href).toBe('https://uk.linkedin.com/company/fewzed-ltd')
  expect(client.target).toBe('_blank')
  expect(client.rel).toBe('noopener noreferrer')
  expect(element.querySelector('.facts').textContent).not.toContain('License')
  expect(element.querySelector('.preview img').getAttribute('src')).toBe(surveys.image)
  const screenshots = element.querySelectorAll('figure button')
  expect(screenshots).toHaveLength(5)
  screenshots[0].click()
  await nextTick()
  expect(element.querySelector('dialog img').getAttribute('src')).toBe(surveys.screenshots[0].src)

  const cards = element.querySelectorAll('.similar .projects-cards a')
  expect(cards).toHaveLength(3)
  for (const card of cards) {
    expect(card.href).not.toBe(surveys.link)
    expect(card.querySelector('.projectCard-tags').textContent).toContain('Design')
    expect(card.querySelector('.projectCard-tags').textContent).toContain('Web')
  }
})

it.each([['en', 1, 'ArrowRight'], ['fa', -1, 'ArrowLeft']])(
  'moves and wraps the screenshot carousel in %s', async (language, direction, key) => {
    const element = await mountDetail(language)
    const track = element.querySelector('.track')
    const [previous, next] = element.querySelectorAll('.controls button')
    Object.defineProperties(track, {
      clientWidth: { value: 400 },
      scrollWidth: { value: 1200 },
      scrollBy: { value: vi.fn() },
      scrollTo: { value: vi.fn() },
    })
    previous.click()
    expect(track.scrollTo).toHaveBeenCalledWith({ left: direction * 800 })
    next.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    expect(track.scrollBy).toHaveBeenCalledWith({ left: direction * 400 })
    track.scrollLeft = direction * 800
    next.click()
    expect(track.scrollTo).toHaveBeenLastCalledWith({ left: 0 })

    const slides = track.querySelectorAll('button')
    slides[0].focus()
    slides[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    expect(document.activeElement).toBe(slides[1])
  },
)

it.each([
  ['en', lunelio, 'ArrowRight', 'ArrowLeft'],
  ['fa', surveys, 'ArrowLeft', 'ArrowRight'],
])('cycles only through the screenshots in %s with keys and buttons', async (language, project, forward, back) => {
  const element = await mountDetail(language, project)
  const dialog = element.querySelector('dialog')
  element.querySelectorAll('figure button')[1].click()
  await nextTick()
  const next = dialog.querySelector('.next')
  const previous = dialog.querySelector('.previous')
  const current = () => dialog.querySelector('img').getAttribute('src')
  const info = dialog.querySelector('[role="status"]')
  const captions = articles[`${project.slug}/${language}.md`].meta.screenshots
  const position = () => info.querySelector('bdi').textContent
  const press = async key => {
    next.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    await nextTick()
  }

  expect(current()).toBe(project.screenshots[1].src)
  expect(position()).toBe('2 / 5')
  expect(info.textContent).toContain(captions[project.screenshots[1].key].caption)
  await press(forward)
  expect(current()).toBe(project.screenshots[2].src)
  expect(position()).toBe('3 / 5')
  expect(info.textContent).toContain(captions[project.screenshots[2].key].caption)
  await press(back)
  expect(current()).toBe(project.screenshots[1].src)
  previous.click()
  await nextTick()
  expect(current()).toBe(project.screenshots[0].src)
  await press(back)
  expect(current()).toBe(project.screenshots.at(-1).src)
  expect(position()).toBe('5 / 5')
  next.click()
  await nextTick()
  expect(current()).toBe(project.screenshots[0].src)
  expect(position()).toBe('1 / 5')
  expect(info.textContent).toContain(captions[project.screenshots[0].key].caption)
  expect(dialog.open).toBe(true)
})

it('shows the selected screenshot and keeps the project source and back links', async () => {
  const element = await mountDetail()
  expect(element.querySelector('article').dir).toBe('rtl')
  expect(element.querySelector('h1').textContent).toBe('Lunelio')
  expect(element.querySelector('.back').getAttribute('href')).toBe('/fa/projects')
  expect([...element.querySelectorAll('.actions a')].map(link => link.href))
    .toEqual([lunelio.link, 'https://www.youtube.com/watch?v=x3gZU8NNUTI', lunelio.releases])
  expect(element.querySelector('.title .version')).toBeNull()
  const version = element.querySelector('.facts .version')
  expect(version.href).toBe(lunelio.releases)
  expect(version.textContent).toContain(lunelio.version)
  expect(element.querySelector('.preview img').getAttribute('src')).toBe(lunelio.image)

  const dialog = element.querySelector('dialog')
  const buttons = element.querySelectorAll('button[aria-haspopup="dialog"]')
  const images = [lunelio.image, '/images/projects/lunelio/desktop.webp', ...lunelio.screenshots.map(screen => screen.src)]
  expect(buttons).toHaveLength(images.length)
  for (const [index, button] of buttons.entries()) {
    button.click()
    await nextTick()
    expect(dialog.open).toBe(true)
    expect(dialog.querySelector('img').getAttribute('src')).toBe(images[index])
    if (button.matches('.preview, .story-image')) {
      expect(dialog.querySelector('.previous, .next, .viewer-info bdi')).toBeNull()
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
      await nextTick()
      expect(dialog.querySelector('img').getAttribute('src')).toBe(images[index])
    } else {
      expect(dialog.querySelector('.viewer-info bdi').textContent).toBe(`${index - 1} / 5`)
    }
    dialog.querySelector('button').click()
    expect(dialog.open).toBe(false)
  }
})
