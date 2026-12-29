import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const hosts = new Set(['files.virgool.ir', 'cdn.dribbble.com', 'raw.githubusercontent.com'])

// Static hosting can only serve variants generated for URLs known at build time.
export async function cacheCardImages(cards, directory) {
  const sources = [...new Set(cards.map(card => card.image).filter(src => src?.startsWith('https://')))]
  const images = {}
  const covers = join(directory, 'covers')
  await mkdir(covers, { recursive: true })

  async function download(src) {
    if (!URL.canParse(src)) return
    const url = new URL(src)
    if (!hosts.has(url.host) || url.username || url.password) return
    try {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(6000) })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const bytes = new Uint8Array(await response.arrayBuffer())
      // Tiny logos already cost less than the smallest preview.
      if (bytes.length < 12000) return
      const { format, width, height, pages } = await sharp(bytes).metadata()
      if (!['jpeg', 'png', 'webp'].includes(format) || pages > 1 || width < 400) return
      const name = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
      const file = `${name}.${format}`
      await writeFile(join(covers, file), bytes)
      images[src] = { path: `/covers/${file}`, width, height }
    } catch (error) {
      console.warn(`Using original cover from ${url.host}: ${error.message}`)
    }
  }

  for (let i = 0; i < sources.length; i += 4) {
    await Promise.all(sources.slice(i, i + 4).map(download))
  }
  return images
}
