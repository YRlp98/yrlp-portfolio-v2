<script setup>
import { provide } from 'vue'
import StoryImage from './StoryImage.vue'
import StoryLink from './StoryLink.vue'
import StoryVideo from './StoryVideo.vue'
import ProjectTags from '~/components/widgets/ProjectTags.vue'
import TextOnlyButton from '~/components/widgets/TextOnlyButton.vue'
import projects from '~/data/projects.json'

const { project, article } = defineProps({
  project: { type: Object, required: true },
  article: { type: Object, required: true },
})
const { meta, body } = article
const tools = meta.tools?.split(/(?<=[,،])\s*/)
const markdownComponents = { img: StoryImage, a: StoryLink, youtube: StoryVideo }
// Nuxt Content includes the excerpt in the full body. Render it once beside the facts.
const overview = meta.excerpt ?? body
const story = { ...body, value: body.value.slice(overview.value.length) }
const github = project.link.startsWith('https://github.com/') ? project.link : project.github
const dribbble = project.link.startsWith('https://dribbble.com/') ? project.link : project.dribbble
const demo = body.value.find(node => node[0] === 'youtube')?.[1].id
const title = project.title.split(' — ')[0]
const actions = [
  { href: project.website, icon: 'fa-solid fa-globe', label: 'liveSite' },
  { href: project.documentation, icon: 'fa-solid fa-book-open', label: 'documentation' },
  { href: github, icon: 'fa-brands fa-github', label: project.website ? 'github' : 'viewOnGithub' },
  { href: project.behance, icon: 'fa-brands fa-behance', label: 'behance' },
  { href: dribbble, icon: 'fa-brands fa-dribbble', label: 'dribbble' },
  { href: demo ? `https://www.youtube.com/watch?v=${demo}` : null, icon: 'fa-solid fa-play', label: 'watchDemo' },
  { href: project.download || project.releases, icon: 'fa-solid fa-download', label: 'download' },
  { href: project.appStore, icon: 'fa-brands fa-app-store-ios', label: 'appStore' },
  { href: project.macAppStore, icon: 'fa-brands fa-app-store', label: 'macAppStore' },
  { href: project.microsoftStore, icon: 'fa-brands fa-windows', label: 'microsoftStore' },
  { href: project.googlePlay, icon: 'fa-brands fa-google-play', label: 'googlePlay' },
  { href: project.npm, icon: 'fa-brands fa-npm', label: 'npm' },
  { href: project.pubDev, icon: 'fa-brands fa-flutter', label: 'pubDev' },
  { href: project.figma, icon: 'fa-brands fa-figma', label: 'figma' },
].filter(action => action.href)
const tags = new Set(project.tags.map(tag => tag.value))
const sharedTags = item => item.tags.filter(tag => tags.has(tag.value)).length
const similarProjects = projects
  .filter(item => item.slug !== project.slug && sharedTags(item))
  .sort((a, b) => sharedTags(b) - sharedTags(a))
  .slice(0, 3)

const { locale } = useI18n()
const { changeDirection } = useDirection()
const direction = computed(() => changeDirection(locale.value))
const track = ref(null)
const viewer = ref(null)
const cover = { src: project.image, alt: meta.coverAlt || project.alt, caption: meta.coverCaption || title }
const screenshots = (project.screenshots ?? []).map(screen => ({
  ...screen, ...meta.screenshots?.[screen.key],
}))
const images = ref([])
const imageIndex = ref(0)
const selected = computed(() => images.value[imageIndex.value])
const canNavigate = computed(() => images.value.length > 1)

function move(step) {
  const rail = track.value
  const sign = direction.value === 'rtl' ? -1 : 1
  const position = Math.abs(rail.scrollLeft)
  const end = rail.scrollWidth - rail.clientWidth

  if (step > 0 && position >= end - 1) rail.scrollTo({ left: 0 })
  else if (step < 0 && position <= 1) rail.scrollTo({ left: sign * end })
  else rail.scrollBy({ left: sign * step * rail.clientWidth })
}

function navigate(event) {
  const step = (event.key === 'ArrowRight') === (direction.value === 'ltr') ? 1 : -1
  if (event.currentTarget === viewer.value) return changeImage(step)
  const buttons = Array.from(track.value.querySelectorAll('button'))
  const index = buttons.indexOf(event.target)
  if (index < 0) return move(step)
  buttons.at((index + step) % buttons.length).focus()
}

function enlarge(group, index = 0) {
  images.value = group
  imageIndex.value = index
  viewer.value.showModal()
}

provide('enlargeProjectImage', enlarge)

function changeImage(step) {
  if (!canNavigate.value) return
  const count = images.value.length
  imageIndex.value = (imageIndex.value + step + count) % count
}
</script>

<template>
  <article class="project-detail default-margin" :dir="direction">
    <nav :aria-label="$t('projects')">
      <NuxtLink class="back" :to="$localePath('/projects')">
        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
        <span>{{ $t('allProjects') }}</span>
      </NuxtLink>
    </nav>

    <header>
      <div class="overview">
        <div class="title">
          <AppImage v-if="project.icon" :src="project.icon" alt="" :width="project.iconSize || 56"
            :height="project.iconSize || 56" sizes="56px" :widths="[56, 112]" />
          <h1 dir="ltr">{{ title }}</h1>
        </div>
        <p>{{ article.description }} {{ meta.intro }}</p>
        <div v-if="actions.length" class="actions">
          <a v-for="action in actions" :key="action.label" class="button action-button"
            :href="action.href" target="_blank" rel="noopener noreferrer">
            <i :class="action.icon" aria-hidden="true"></i>
            <span>{{ $t(action.label) }}</span>
          </a>
        </div>
      </div>

      <button class="preview button media-button" type="button" aria-haspopup="dialog"
        :aria-label="`~/projects/${project.slug} — ${$t('enlargeImage', { image: cover.alt })}`"
        @click="enlarge([cover])">
        <span class="terminal" dir="ltr" aria-hidden="true">
          <i class="fa-solid fa-terminal"></i>
          ~/projects/{{ project.slug }}
        </span>
        <AppImage :src="project.image" :alt="cover.alt" sizes="(min-width: 1280px) 644px, (min-width: 768px) 55vw, 100vw"
          :width="project.imageWidth" :height="project.imageHeight" fetchpriority="high" />
      </button>
    </header>

    <section class="details">
      <h2>
        <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
        <span>{{ $t('aboutProject') }}</span>
      </h2>
      <ContentRenderer class="prose" :value="overview" :prose="false" :components="markdownComponents" />
      <dl class="facts">
        <div>
          <dt>{{ $t('projectType') }}</dt>
          <dd><ProjectTags :tags="project.tags" linked /></dd>
        </div>
        <div v-if="meta.platform">
          <dt>{{ $t('platform') }}</dt>
          <dd>{{ meta.platform }}</dd>
        </div>
        <div v-if="project.version">
          <dt>{{ $t('version') }}</dt>
          <dd>
            <a v-if="project.releases" class="version fact-link" :href="project.releases" target="_blank"
              rel="noopener noreferrer" :aria-label="$t('releases') + ' v' + project.version">
              <bdi>v{{ project.version }}</bdi>
              <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
            </a>
            <bdi v-else>v{{ project.version }}</bdi>
          </dd>
        </div>
        <div v-if="tools" class="tools">
          <dt>{{ $t('projectTools') }}</dt>
          <dd>
            <bdi>
              <template v-for="(tool, index) in tools" :key="index">
                {{ index ? ' ' : '' }}<span>{{ tool }}</span>
              </template>
            </bdi>
          </dd>
        </div>
        <div v-if="project.year">
          <dt>{{ $t('projectYear') }}</dt>
          <dd>{{ project.year }}</dd>
        </div>
        <div v-if="project.client">
          <dt>{{ $t('client') }}</dt>
          <dd>
            <a v-if="project.clientWebsite" class="fact-link" :href="project.clientWebsite" target="_blank"
              rel="noopener noreferrer">
              <bdi>{{ project.client }}</bdi>
              <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
            </a>
            <bdi v-else>{{ project.client }}</bdi>
          </dd>
        </div>
        <div v-if="project.license">
          <dt>{{ $t('license') }}</dt>
          <dd>{{ project.license }}</dd>
        </div>
      </dl>
      <ContentRenderer v-if="story.value.length" class="prose story" :value="story" :prose="false" :components="markdownComponents" />
    </section>

    <section v-if="screenshots.length" class="gallery" aria-labelledby="gallery-title" @keydown.left.right.prevent="navigate">
      <div class="controls">
        <h2 id="gallery-title">
          <i class="fa-solid fa-camera" aria-hidden="true"></i>
          <span>{{ $t('screenshots') }}</span>
        </h2>
        <button class="button icon-button" v-if="screenshots.length > 1" type="button" :aria-label="$t('previousSlide')" @click="move(-1)">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
        </button>
        <button class="button icon-button" v-if="screenshots.length > 1" type="button" :aria-label="$t('nextSlide')" @click="move(1)">
          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </div>
      <div ref="track" class="track">
        <figure v-for="(screen, index) in screenshots" :key="screen.key"
          :class="[screen.key, { wide: screen.width > screen.height }]">
          <button class="button media-button" type="button" aria-haspopup="dialog"
            :aria-label="$t('enlargeImage', { image: screen.alt })"
            @click="enlarge(screenshots, index)">
            <AppImage :src="screen.src" :alt="screen.alt"
              :sizes="screen.width > screen.height
                ? '(min-width: 1280px) 580px, (min-width: 768px) 48vw, 88vw'
                : '(min-width: 1280px) 290px, (min-width: 768px) 25vw, 88vw'"
              :width="screen.width" :height="screen.height" loading="lazy" />
          </button>
          <figcaption>{{ screen.caption }}</figcaption>
        </figure>
      </div>
    </section>

    <section v-if="similarProjects.length" class="similar" aria-labelledby="similar-title">
      <h2 id="similar-title">
        <i class="fa-solid fa-code-branch" aria-hidden="true"></i>
        <span>{{ $t('similarProjects') }}</span>
      </h2>
      <div class="projects-cards card-grid">
        <WidgetsProjectCard v-for="item in similarProjects" :key="item.link" :project="item" />
      </div>
      <TextOnlyButton :text="$t('seeAllProjects')" link="/projects" />
    </section>

    <dialog ref="viewer" :aria-label="$t('screenshots')" @click.self="viewer.close()"
      @keydown.left.right.prevent="navigate">
      <button class="close button icon-button" type="button" :aria-label="$t('closeImage')" @click="viewer.close()">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <AppImage v-if="selected" :src="selected.src" :alt="selected.alt" />
      <div class="viewer-footer">
        <div class="viewer-info" role="status" aria-atomic="true">
          <template v-if="selected">
            <bdi v-if="canNavigate" dir="ltr"><span>{{ imageIndex + 1 }}</span> / {{ images.length }}</bdi>
            <span>{{ selected.caption }}</span>
          </template>
        </div>
        <template v-if="canNavigate">
          <button class="previous button icon-button" type="button" :aria-label="$t('previousSlide')" @click="changeImage(-1)">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
          <button class="next button icon-button" type="button" :aria-label="$t('nextSlide')" @click="changeImage(1)">
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </template>
      </div>
    </dialog>
  </article>
</template>

<style scoped>
.project-detail {
  --section-gap: clamp(4rem, 8vw, 7.5rem);
  --mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  padding-top: clamp(7rem, 10vw, 10rem);
}

nav a, .fact-link {
  color: inherit;
  font: inherit;
  border-radius: var(--radius-default);
  text-decoration: none;
  transition: color 180ms, background-color 180ms;
}
nav a, .title, .actions, .controls, h2 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
h1, .back span, .actions span, h2 span { text-box: trim-both cap alphabetic; }
[dir="rtl"] :is(.back, .actions, h2) span { text-box-edge: ex alphabetic; }
@supports not (text-box: trim-both cap alphabetic) {
  h1, [dir="ltr"] :is(.back, .actions, h2) span { position: relative; top: 0.14em; }
}
nav a:hover, .fact-link:hover, h2 i, .fa-terminal { color: var(--color-accent); }
[dir="rtl"] :is(.fa-arrow-left, .fa-arrow-right) { scale: -1 1; }
img { display: block; width: 100%; height: auto; border-radius: var(--radius-default); }
p { font-size: 1.0625rem; line-height: 1.65; text-wrap: pretty; }
h2 { font-size: clamp(1.5rem, 2.5vw, 2.125rem); }
h2 i { font-size: 0.75em; }

.back { width: fit-content; min-height: 44px; color: var(--color-text-muted); }
header, .details {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  align-items: center;
  gap: clamp(2rem, 6vw, 5rem);
}
header { isolation: isolate; margin-top: 2.5rem; }
.title { flex-wrap: wrap; gap: 1rem; }
.title img { width: clamp(2.5rem, 4.5vw, 3.5rem); }
h1 { font-size: clamp(2.75rem, 5vw, 4rem); line-height: 1.05; }
.overview { container-type: inline-size; }
.overview p { margin-block: 1.5rem 2rem; font-size: 1.1875rem; }
.actions { flex-wrap: wrap; align-items: stretch; }
.actions:has(> :nth-child(4)) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
}
.actions:has(> :nth-child(4)) a { justify-content: center; padding-inline: 0.25rem; gap: 0.375rem; }
.actions:has(> :nth-child(4)) .fa-brands { font-size: 1rem; }
.actions .fa-brands { font-size: 1.25rem; }
.actions i { color: var(--color-text); }
.actions .fa-play { font-size: 0.875rem; }
@container (max-width: 28rem) {
  .actions a { padding-inline: 0.625rem; gap: 0.5rem; }
}
@container (max-width: 21rem) {
  .actions a { padding-inline: 0.5rem; gap: 0.375rem; font-size: 0.875rem; }
  .actions .fa-brands { font-size: 1rem; }
}
@container (max-width: 20rem) {
  h1 { font-size: 2.25rem; }
  .title img { width: 2.25rem; }
}

.preview { display: block; }
.preview::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset-block-start: 15px;
  inset-inline-start: 15px;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border: 2px solid var(--color-accent);
  border-radius: inherit;
}
.terminal {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  padding-inline: 1rem;
  font: 0.875rem var(--mono);
  color: var(--color-text-muted);
}
.preview img {
  border-radius: 0 0 var(--radius-default) var(--radius-default);
}
section { margin-top: var(--section-gap); }
.controls h2 { margin-inline-end: auto; }
.track {
  display: flex;
  container-type: inline-size;
  gap: 1.25rem;
  padding-block: 1rem;
  margin-top: 1rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
figure {
  flex: 0 0 calc((100% - 3.75rem) / 4);
  scroll-snap-align: start;
  scroll-snap-stop: always;
}
figure.wide { flex-basis: calc(50% - 0.625rem); }
figure button {
  height: calc((50cqi - 0.625rem) * 933 / 1686);
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
}
figure button:focus-visible { outline-offset: -4px; }
figure img { height: 100%; object-fit: cover; }
figure:where(.settings, .wide) img { object-position: top; }
figure:is(.driver, .studies, .heroDesktop, .heroTablet, .heroMobile) img { object-fit: contain; }
figure.heroDesktop img { object-position: center; }
figure:is(.small, .medium) img { width: 78%; height: 74%; object-fit: contain; }
figcaption { margin-top: 0.875rem; line-height: 1.4; color: var(--color-text-muted); }

.details {
  align-items: baseline;
  row-gap: 1.75rem;
}
.details h2 { grid-column: 1 / -1; }

.facts {
  display: grid;
  gap: 0.75rem;
  border-inline-start: 2px solid var(--color-accent);
  padding-inline-start: 20px;
}
.facts div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.25rem 1rem; }
.facts .tools { display: grid; grid-template-columns: auto minmax(0, 1fr); }
.tools dd { text-wrap: balance; }
.tools span { white-space: nowrap; }
.facts div + div { border-top: 1px solid var(--color-border); padding-top: 0.75rem; }
dd { margin-inline-start: auto; text-align: end; }
dt { color: var(--color-text-muted); }
.fact-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding-block: 0.375rem;
  margin-block: -0.375rem;
}
.fact-link i { font-size: 0.75rem; color: var(--color-accent); }
.prose {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 1.0625rem;
  line-height: 1.65;
}
.prose :deep(p) { text-wrap: pretty; }
.prose :deep(> * + *) { margin-top: 1rem; }
.story { grid-column: 1; }
.story :deep(> * + *) { margin-top: 1.25rem; }
.prose :deep(:is(h2, h3, h4)) {
  margin-top: 2.75rem;
  font-size: clamp(1.375rem, 2vw, 1.625rem);
  line-height: 1.25;
}
.story :deep(> :first-child) { margin-top: 0; }
.prose :deep(:is(ol, ul)) { padding-inline-start: 1.75rem; }
.prose :deep(li) { padding-inline-start: 0.375rem; }
.prose :deep(li + li) { margin-top: 0.875rem; }
.prose :deep(li::marker) { color: var(--color-accent); font-weight: bold; }
.prose :deep(strong) { font-weight: bold; }
.prose :deep(a) {
  color: var(--color-accent);
  text-underline-offset: 0.2em;
  transition: color 180ms;
}
.prose :deep(a:is(:hover, :focus-visible)) {
  color: var(--color-text);
  text-decoration-color: var(--color-accent);
  text-decoration-thickness: 2px;
}
.prose :deep(blockquote) { border-inline-start: 2px solid var(--color-accent); padding-inline-start: 1rem; }
.prose :deep(pre), .prose :deep(table) { display: block; overflow-x: auto; }
.prose :deep(pre) { background: var(--color-surface); padding: 1rem; border-radius: var(--radius-default); direction: ltr; }
.prose :deep(code) { font-family: var(--mono); }
.prose :deep(:is(td, th)) { text-align: start; padding: 0.5rem 1rem; border-bottom: 1px solid var(--color-border); }
.similar .textOnlyButton {
  display: block;
  width: fit-content;
  margin: 2.5rem auto 0;
}
.projects-cards { margin-top: 2.5rem; }
@media (min-width: 768px) {
  .preview { order: -1; }
  .projects-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .projects-cards > a {
    height: clamp(10.5rem, 20vw, 245px);
    padding: min(1.75vw, 22px);
  }
}
:global(html:has(.project-detail dialog[open])) { overflow: hidden; }
dialog {
  --viewer-inset: max(1rem, env(safe-area-inset-top), env(safe-area-inset-bottom));
  margin: auto;
  background: transparent;
  max-width: 100vw;
}
dialog::backdrop { background: var(--color-glass); }
dialog button { position: fixed; }
dialog .close { inset-block-start: var(--viewer-inset); inset-inline-end: 1rem; }
dialog .previous, dialog .next { top: calc(50% - 22px); }
dialog .previous { inset-inline-start: 1rem; }
dialog .next { inset-inline-end: 1rem; }
.viewer-footer {
  position: fixed;
  inset-inline-start: 1rem;
  bottom: var(--viewer-inset);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.viewer-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 44px;
  padding-inline: 0.875rem;
  border-radius: var(--radius-default);
  background: var(--color-surface);
  color: var(--color-text);
}
.viewer-info bdi { font: 0.875rem var(--mono); color: var(--color-text-muted); }
.viewer-info bdi span { color: var(--color-accent); }
dialog img {
  width: auto;
  max-width: calc(100vw - 10rem);
  max-height: calc(100dvh - 2 * var(--viewer-inset) - 7rem);
}

@media (max-width: 1050px) {
  .actions { gap: 0.5rem; }
  .overview p { font-size: 1.0625rem; }
}
@media (min-width: 768px) and (max-width: 1050px) {
  figure { flex-basis: calc((100% - 2.5rem) / 3); }
  figure.wide { flex-basis: calc((200% - 1.25rem) / 3); }
  figure button { height: calc((200cqi - 1.25rem) / 3 * 933 / 1686); }
}
@media screen and (min-width: 768px) {
  .details {
    grid-template-columns: minmax(0, 1fr) minmax(17rem, 34%);
    align-items: start;
  }
  .facts {
    grid-column: 2;
    grid-row: 2;
  }
  .details:has(.story) .facts { grid-row: 2 / 4; }
}
@media screen and (min-width: 768px) and (min-height: 36rem) {
  /* Keep the viewport as the sticky sidebar’s scroll container. */
  :global(body:has(.project-detail)) { overflow-x: clip !important; overflow-y: visible; }
  .details:has(.story) .facts {
    position: sticky;
    top: 7rem;
  }
}
@media (max-width: 767px) {
  .project-detail { padding-top: max(1rem, env(safe-area-inset-top)); }
  header, .details { grid-template-columns: minmax(0, 1fr); }
  .projects-cards, .similar .textOnlyButton { margin-top: 1.5rem; }
  .title { gap: 0.625rem; }
  .overview p { margin-block: 1rem 1.5rem; }
  .preview { margin-inline-end: 15px; width: calc(100% - 15px); }
  .controls { gap: 0.5rem; }
  .track { margin-top: 0.75rem; gap: 12px; }
  figure, figure.wide { flex-basis: 88%; }
  figure button { height: min(66cqi, 22rem); }
  figure:not(.settings) img { object-fit: contain; }
  figure img { object-position: center; }
  dialog img { max-width: 96vw; }
  .viewer-footer { inset-inline-end: 1rem; }
  .viewer-info {
    margin-inline-end: auto;
    padding-inline: 0.625rem;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0.125rem;
    font-size: 0.875rem;
  }
  dialog .previous, dialog .next { position: static; flex: none; }
}
@media (max-width: 374px) {
  .terminal { padding-inline: 0.75rem; gap: 0.5rem; font-size: 0.8125rem; }
}

@media print {
  nav, .controls button, dialog, .similar { display: none; }
  .track { container-type: normal; display: grid; grid-template-columns: 1fr 1fr; }
  figure { break-inside: avoid; }
  figure button { height: 10rem; }
  figure img { object-fit: contain; }
}
</style>
