import englishPreviews from '../data/blogs.en.json'
import { virgoolPostLink } from './virgool.js'

export function localizeBlogPost(post, locale) {
  const id = post.link?.match(/-([a-z0-9]{12})$/)?.[1]
  const preview = locale === 'en' ? englishPreviews[id] : undefined

  if (!preview) return { ...post, language: 'fa' }

  return { ...post, ...preview, alt: post.image ? preview.title : '', language: 'en' }
}

export function blogArticleLink(link, locale) {
  if (locale !== 'en') return link

  const article = virgoolPostLink(link)
  if (!article) return link

  const translateUrl = new URL('https://translate.google.com/translate')
  translateUrl.search = new URLSearchParams({ sl: 'fa', tl: 'en', u: article }).toString()
  return translateUrl.href
}
