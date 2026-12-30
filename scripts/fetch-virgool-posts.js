import { mergeBlogPosts, virgoolCoverImage, virgoolPostLink, virgoolPostsApiUrl } from '../utils/virgool.js'

export async function fetchVirgoolPosts(saved = []) {
  const posts = new Map()
  const signal = AbortSignal.timeout(6000)
  let lastPage = 1

  for (let page = 1; page <= lastPage; page++) {
    const response = await fetch(`${virgoolPostsApiUrl}?page=${page}`, {
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal,
    })
    if (!response.ok) throw new Error(`Virgool returned HTTP ${response.status}`)

    const { data, pagination } = await response.json()
    if (!Array.isArray(data) || !Number.isSafeInteger(pagination?.lastPage) || pagination.lastPage < 1) {
      throw new Error('Unexpected Virgool posts response')
    }
    lastPage = pagination.lastPage

    for (const post of data) {
      const title = typeof post?.title === 'string' ? post.title.trim() : ''
      const link = virgoolPostLink(post?.url)
      if (!title || !link) continue

      const image = virgoolCoverImage(post.image)
      const publishedAt = typeof post.publishedAt === 'string' ? post.publishedAt.slice(0, 10) : ''
      posts.set(link, {
        title,
        link,
        publishedAt: Number.isFinite(Date.parse(publishedAt)) ? publishedAt : '',
        description: typeof post.description === 'string' ? post.description : '',
        image,
        alt: image ? title : '',
        likeCount: Number.isSafeInteger(post.likesCount) && post.likesCount >= 0 ? post.likesCount : null,
        commentCount: Number.isSafeInteger(post.commentsCount) && post.commentsCount >= 0 ? post.commentsCount : null,
      })
    }
  }

  if (!posts.size) throw new Error('Virgool returned no usable posts')
  return mergeBlogPosts([...posts.values()], saved)
}
