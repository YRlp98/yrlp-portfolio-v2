import englishPreviews from '../data/blogs.en.json'
import farsiPreviews from '../data/blogs.fa.json'
import { virgoolPostLink } from './virgool.js'

export function localizeBlogPost(post, locale) {
  const id = post.link?.match(/-([a-z0-9]{12})$/)?.[1]
  const english = locale === 'en' ? englishPreviews[id] : undefined
  if (english) {
    return { ...post, ...english, alt: post.image ? english.title : '', language: 'en' }
  }

  const farsi = farsiPreviews[id]
  if (!farsi) return { ...post, language: 'fa' }

  const alt = farsi.title && post.alt === post.title ? farsi.title : post.alt
  return { ...post, ...farsi, alt, language: 'fa' }
}

export function blogArticleLink(link, locale) {
  if (locale !== 'en') return link

  const article = virgoolPostLink(link)
  if (!article) return link

  const translateUrl = new URL('https://translate.google.com/translate')
  translateUrl.search = new URLSearchParams({ sl: 'fa', tl: 'en', u: article }).toString()
  return translateUrl.href
}
