import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { useBlogPosts } from '../composables/useBlogPosts.js'
import fallbackPosts from '../data/blogs.json'
import { fetchVirgoolPosts } from '../scripts/fetch-virgool-posts.js'
import { blogArticleLink, localizeBlogPost } from '../utils/localize-blog-post.js'

let mounted
let fetchProfile

beforeEach(() => {
  mounted = []
  const state = new Map()
  fetchProfile = vi.fn()
  vi.stubGlobal('fetch', fetchProfile)
  vi.stubGlobal('onMounted', callback => mounted.push(callback))
  vi.stubGlobal('useAppConfig', () => ({ blogPosts: fallbackPosts }))
  vi.stubGlobal('useState', (key, init) => {
    if (!state.has(key)) state.set(key, ref(init()))
    return state.get(key)
  })
})

afterEach(() => vi.unstubAllGlobals())

it('shares one profile request and updates the posts in profile order', async () => {
  fetchProfile.mockResolvedValue(new Response(`
    <article>
      <a href="https://virgool.ir/@YRlp98/new-post-abcdefghijkl"><h3>پست جدید</h3><span>خلاصه</span></a>
      <a href="https://virgool.ir/@YRlp98/new-post-abcdefghijkl">
        <img src="https://files.virgool.ir/upload/new.png?x-img=thumbnail" alt="جلد پست">
      </a>
      <footer>
        <button name="like"></button><span>۱٬۲۳۴</span>
        <a href="/@YRlp98/new-post-abcdefghijkl#--responses"><span>۰</span></a>
      </footer>
    </article>
    <article>
      <a href="/Xeniac/older-post-mnopqrstuvwx"><h3>پست قبلی</h3></a>
      <img src="https://files.virgool.ir.invalid/cover.png">
    </article>
    <article>
      <a href="https://virgool.ir.invalid/@YRlp98/invalid-post-abcdefghijkl"><h3>External link</h3></a>
    </article>
  `))

  const homePosts = useBlogPosts()
  const blogPosts = useBlogPosts()
  expect(homePosts.value).toEqual(fallbackPosts)
  await Promise.all(mounted.map(callback => callback()))

  expect(fetchProfile).toHaveBeenCalledTimes(1)
  expect(fetchProfile).toHaveBeenCalledWith('https://virgool.ir/@YRlp98', expect.objectContaining({ credentials: 'omit' }))
  expect(homePosts).toBe(blogPosts)
  expect(blogPosts.value.slice(0, 2)).toEqual([
    {
      title: 'پست جدید',
      description: 'خلاصه',
      link: 'https://virgool.ir/@YRlp98/new-post-abcdefghijkl',
      image: 'https://files.virgool.ir/upload/new.png',
      alt: 'جلد پست',
      likeCount: 1234,
      commentCount: 0,
    },
    {
      title: 'پست قبلی',
      description: '',
      link: 'https://virgool.ir/Xeniac/older-post-mnopqrstuvwx',
      image: '',
      alt: '',
      likeCount: null,
      commentCount: null,
    },
  ])
  expect(blogPosts.value.slice(2)).toEqual(fallbackPosts)
})

it('keeps saved article covers and publication dates through both Virgool refreshes', async () => {
  const saved = fallbackPosts.find(post => post.link.endsWith('epk8ffamktgf'))
  const link = encodeURI(saved.link)
  fetchProfile.mockResolvedValueOnce(Response.json({
    data: [{ title: saved.title, url: link, image: null, publishedAt: '2025-02-06T00:05:04+04:30' }],
    pagination: { lastPage: 1 },
  }))
  const posts = useBlogPosts()
  posts.value = await fetchVirgoolPosts(fallbackPosts)
  expect(posts.value[0]).toMatchObject({ image: saved.image, publishedAt: '2025-02-06' })

  fetchProfile.mockResolvedValueOnce(new Response(`
    <article>
      <a href="${link}"><h3>${saved.title}</h3></a>
      <img src="https://static.virgool.ir/images/app/no-thumbnail.png">
    </article>
  `))
  await mounted[0]()
  expect(posts.value[0]).toMatchObject({ image: saved.image, alt: saved.title, publishedAt: '2025-02-06' })
})

it('keeps the prerendered posts if Virgool returns an unrecognized page', async () => {
  fetchProfile.mockResolvedValue(new Response('<main>Profile unavailable</main>'))
  const posts = useBlogPosts()
  await mounted[0]()
  expect(posts.value).toEqual(fallbackPosts)
})

it('keeps the prerendered posts if the profile request fails', async () => {
  fetchProfile.mockRejectedValue(new TypeError('Failed to fetch'))
  const posts = useBlogPosts()
  await mounted[0]()
  expect(posts.value).toEqual(fallbackPosts)
})

it('fetches all Virgool pages for prerendering and keeps their covers and counts', async () => {
  fetchProfile
    .mockResolvedValueOnce(Response.json({
      data: [{
        title: 'پست جدید',
        url: 'https://virgool.ir/@YRlp98/new-post-abcdefghijkl',
        image: 'https://files.virgool.ir/upload/new.png',
        publishedAt: '2024-07-13T18:22:11+04:30',
        likesCount: 2,
        commentsCount: 0,
      }],
      pagination: { lastPage: 2 },
    }))
    .mockResolvedValueOnce(Response.json({
      data: [{
        title: 'پست قبلی',
        url: 'https://virgool.ir/@YRlp98/older-post-mnopqrstuvwx',
      }],
      pagination: { lastPage: 2 },
    }))

  const posts = await fetchVirgoolPosts()
  expect(fetchProfile).toHaveBeenCalledTimes(2)
  expect(fetchProfile.mock.calls[1][0]).toMatch(/\?page=2$/)
  expect(posts).toMatchObject([
    { title: 'پست جدید', image: 'https://files.virgool.ir/upload/new.png', publishedAt: '2024-07-13', likeCount: 2, commentCount: 0 },
    { title: 'پست قبلی', image: '' },
  ])
})

it('uses proofread previews while preserving the original post and metadata', () => {
  const post = fallbackPosts.find(post => post.link.endsWith('s49iqwetlwxd'))
  expect(localizeBlogPost(post, 'en')).toMatchObject({
    title: 'Node.js Best Practices: A Guide for Developers',
    alt: 'Node.js Best Practices: A Guide for Developers',
    language: 'en',
  })
  expect(localizeBlogPost(post, 'fa')).toEqual({
    ...post,
    description: 'روش‌های کاربردی برای استفادهٔ بهتر از Node.js و ساخت برنامه‌های وب سریع و مقیاس‌پذیر.',
    language: 'fa',
  })
  expect(post.description).toContain('وب اسکرپینگ')

  const flutterPost = fallbackPosts.find(post => post.link.endsWith('c8rup1enxz4f'))
  const localized = localizeBlogPost(flutterPost, 'fa')
  expect(localized.title).toBe('نقشهٔ راهی برای تبدیل شدن به یک توسعه‌دهندهٔ فلاتر')
  expect(localized.alt).toBe(localized.title)
  expect(localized.link).toBe(flutterPost.link)
})

it('keeps an untranslated preview in Persian while offering an English article', () => {
  const post = {
    title: 'پست جدید',
    description: 'خلاصهٔ پست',
    link: 'https://virgool.ir/@YRlp98/پست-جدید-abcdefghijkl',
  }
  expect(localizeBlogPost(post, 'en')).toEqual({ ...post, language: 'fa' })
  expect(blogArticleLink(post.link, 'fa')).toBe(post.link)

  const translatedLink = new URL(blogArticleLink(post.link, 'en'))
  expect(translatedLink.origin).toBe('https://translate.google.com')
  expect(Object.fromEntries(translatedLink.searchParams)).toEqual({
    sl: 'fa',
    tl: 'en',
    u: new URL(post.link).href,
  })
})
