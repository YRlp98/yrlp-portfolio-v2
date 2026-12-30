import { mergeBlogPosts, virgoolCoverImage, virgoolPostLink, virgoolProfileUrl } from '../utils/virgool.js'

function readCount(element) {
  const digits = element?.textContent.trim()
    .replace(/[۰-۹٠-٩]/g, digit => '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10)
    .replace(/[٬,]/g, '')

  return /^\d+$/.test(digits) ? Number(digits) : null
}

function readProfile(html) {
  const profile = new DOMParser().parseFromString(html, 'text/html')
  const posts = new Map()

  // Virgool renders each public post as an article with a linked heading.
  for (const card of profile.querySelectorAll('article')) {
    const heading = card.querySelector('a[href] > h3')
    const title = heading?.textContent.trim()
    const link = virgoolPostLink(heading?.parentElement.getAttribute('href'))
    if (!title || !link) continue

    const cover = card.querySelector('img[src]')
    const image = virgoolCoverImage(cover?.getAttribute('src'))

    posts.set(link, {
      title,
      link,
      description: heading.parentElement.querySelector(':scope > span, :scope > p')?.textContent.trim() ?? '',
      image,
      alt: image ? cover.getAttribute('alt') || title : '',
      likeCount: readCount(card.querySelector('footer button[name="like"] + span')),
      commentCount: readCount(card.querySelector('footer a[href$="#--responses"] > span')),
    })
  }

  return [...posts.values()]
}

export function useBlogPosts() {
  const { blogPosts } = useAppConfig()
  const posts = useState('blog-posts', () => blogPosts)
  const requested = useState('blog-posts-requested', () => false)

  onMounted(async () => {
    if (requested.value) return
    requested.value = true

    try {
      const response = await fetch(virgoolProfileUrl, {
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        priority: 'low',
        signal: AbortSignal.timeout(6000),
      })
      if (!response.ok) return

      const latestPosts = readProfile(await response.text())
      if (!latestPosts.length) return

      // The profile HTML only lists the first page. Keep older posts from the build.
      const latestLinks = new Set(latestPosts.map(post => post.link))
      const refreshed = mergeBlogPosts(latestPosts, posts.value)
      posts.value = refreshed.concat(posts.value.filter(post => !latestLinks.has(virgoolPostLink(post.link))))
    } catch {
      // Keep the prerendered posts when Virgool is unreachable.
    }
  })

  return posts
}
