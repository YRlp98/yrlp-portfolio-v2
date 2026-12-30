const origin = 'https://virgool.ir'
const imageOrigin = 'https://files.virgool.ir'
const username = 'YRlp98'

export const virgoolProfileUrl = `${origin}/@${username}`
export const virgoolPostsApiUrl = `${origin}/api2/app/users/${username}/posts`

function parseUrl(value, allowedOrigin) {
  if (typeof value !== 'string' || !value) return null

  try {
    const url = new URL(value, origin)
    if (url.protocol === 'https:' && url.origin === allowedOrigin && !url.username && !url.password) return url
  } catch {
    // Skip invalid URLs from Virgool.
  }

  return null
}

export function virgoolPostLink(value) {
  const url = parseUrl(value, origin)
  return url && /^\/[^/]+\/[^/]+-[a-z0-9]{12}$/.test(url.pathname) ? url.origin + url.pathname : ''
}

export function virgoolCoverImage(value) {
  const url = parseUrl(value, imageOrigin)
  // Virgool's profile uses thumbnails sized for its smaller cards.
  url?.searchParams.delete('x-img')
  return url?.href ?? ''
}

// Virgool can omit the cover in its API and the publication date in its profile.
export function mergeBlogPosts(latest, saved) {
  const byLink = new Map(saved.map(post => [virgoolPostLink(post.link), post]))
  return latest.map(post => {
    const previous = byLink.get(post.link)
    if (!previous) return post
    const image = post.image || previous.image
    return {
      ...post,
      image,
      alt: image ? post.alt || previous.alt || post.title : '',
      publishedAt: post.publishedAt || previous.publishedAt,
    }
  })
}
