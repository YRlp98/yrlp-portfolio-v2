import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import subsetFont from 'subset-font'

const root = dirname(createRequire(import.meta.url).resolve('@fortawesome/fontawesome-free/package.json'))

// Keep the CSS and fonts in sync with both template icons and data-driven icons.
export async function subsetIcons(source, output) {
  const metadata = JSON.parse(await readFile(join(root, 'metadata/icon-families.json'), 'utf8'))
  const codepoints = new Map()
  for (const [name, icon] of Object.entries(metadata)) {
    for (const key of [name, ...(icon.aliases?.names ?? [])]) codepoints.set(key, icon.unicode)
  }

  const glyphs = { solid: new Set(), brands: new Set() }
  for (const folder of ['components', 'pages', 'data']) {
    const dir = join(source, folder)
    for (const file of await readdir(dir, { recursive: true })) {
      if (!/\.(vue|js|json)$/.test(file)) continue
      const text = await readFile(join(dir, file), 'utf8')
      for (const [, style, name] of text.matchAll(/fa-(solid|brands)\s+fa-([\w-]+)/g)) {
        const code = codepoints.get(name)
        if (!code) throw new Error(`Unknown icon fa-${name} in ${file}`)
        glyphs[style].add(String.fromCodePoint(parseInt(code, 16)))
      }
    }
  }

  await mkdir(output, { recursive: true })
  for (const [style, weight] of [['solid', 900], ['brands', 400]]) {
    const file = `fa-${style}-${weight}.woff2`
    const font = await readFile(join(root, 'webfonts', file))
    const subset = await subsetFont(font, [...glyphs[style]].join(''), { targetFormat: 'woff2' })
    await writeFile(join(output, file), subset)
  }
}
