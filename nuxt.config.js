import { initialLoaderScript } from './utils/initial-loader.js'
import fallbackPosts from './data/blogs.json' with { type: 'json' }
import projects from './data/projects.json' with { type: 'json' }
import { fileURLToPath } from 'node:url'
import { subsetIcons } from './scripts/subset-icons.js'
import { cacheCardImages } from './scripts/cache-card-images.js'
import { fetchVirgoolPosts } from './scripts/fetch-virgool-posts.js'
import { homeSeoContent } from './utils/site.js'

const blogPosts = process.env.NODE_ENV === 'production'
  ? await fetchVirgoolPosts(fallbackPosts).catch((error) => {
    console.warn(`Using saved blog posts: ${error.message}`)
    return fallbackPosts
  })
  : fallbackPosts

const imageCache = fileURLToPath(new URL('./.data/card-images', import.meta.url))
const cardImages = process.env.NODE_ENV === 'production'
  ? await cacheCardImages([...blogPosts, ...projects], imageCache)
  : {}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-04-01',

  appConfig: { blogPosts, cardImages },

  alias: {
    'portfolio-fonts': process.env.NODE_ENV === 'production'
      ? fileURLToPath(new URL('./.data/portfolio-fonts', import.meta.url))
      : fileURLToPath(new URL('./node_modules/@fortawesome/fontawesome-free/webfonts', import.meta.url)),
  },
  // Vercel's runtime optimizer cannot read our build-only cover cache.
  image: { provider: process.env.NODE_ENV === 'production' ? 'ipxStatic' : 'ipx', dirs: [imageCache] },
  nitro: {
    prerender: { routes: ['/', '/fa', '/projects', '/fa/projects', '/blog', '/fa/blog'], crawlLinks: true },
  },
  experimental: {
    defaults: { nuxtLink: { prefetchOn: 'interaction' } },
  },

  site: {
    url: 'https://yrlp.ir',
    name: 'YRlp | Yousef Roshandel',
  },

  app: {
    head: {
      title: homeSeoContent.en.title,
      htmlAttrs: {
        lang: 'en',
        'data-theme': 'dark',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        {
          name: 'description',
          content: homeSeoContent.en.description,
        },
        { name: 'format-detection', content: 'telephone=no' },
        // Both tags must exist before the blocking theme script (priority 50) runs.
        { name: 'theme-color', content: '#131313', tagPriority: 48 },
        { name: 'color-scheme', content: 'dark', tagPriority: 49 },
        { name: 'apple-mobile-web-app-title', content: 'YRlp' },
        {
          property: 'og:title',
          content: homeSeoContent.en.title,
        },
        {
          property: 'og:description',
          content: homeSeoContent.en.description,
        },
        { property: 'og:url', content: 'https://yrlp.ir' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon/favicon-96x96.png', sizes: '96x96' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon/favicon.svg' },
        { rel: 'shortcut icon', href: '/favicon/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon/apple-touch-icon.png' },
        { rel: 'manifest', href: '/favicon/site.webmanifest' },
      ],
      script: [
        { key: 'initial-loader', 'data-cfasync': 'false', innerHTML: initialLoaderScript, tagPriority: 51 },
        {
          'data-cfasync': 'false',
          innerHTML: `(function () {
              var savedTheme;
              try { savedTheme = localStorage.getItem('theme'); } catch (error) {}
              var scheme = savedTheme === 'system' ? 'light dark' : (savedTheme === 'light' ? 'light' : 'dark');
              var theme = scheme === 'light dark'
                ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
                : scheme;
              document.querySelector('meta[name="color-scheme"]').content = scheme;
              document.documentElement.dataset.theme = theme;
              document.documentElement.style.colorScheme = scheme;
              var themeColor = document.querySelector('meta[name="theme-color"]');
              if (themeColor) themeColor.setAttribute('content', theme === 'light' ? '#f7f9f6' : '#131313');
          })();`,
        },
      ],
    },
  },

  // Global CSS
  css: ['@/assets/css/main.scss'],

  modules: [
    async function portfolioFonts(_, nuxt) {
      if (!nuxt.options.dev) await subsetIcons(nuxt.options.rootDir, nuxt.options.alias['portfolio-fonts'])
    },
    '@nuxt/image', '@nuxt/content', '@nuxtjs/sitemap', '@nuxtjs/robots', '@nuxtjs/i18n',
    ...(process.env.VERCEL ? ['@vercel/speed-insights'] : []),
  ],

  content: {
    experimental: { sqliteConnector: 'native' },
    build: { markdown: { highlight: false } },
  },

  // Vite: inject SCSS mixins globally (replaces @nuxtjs/style-resources)
  vite: {
    optimizeDeps: {
      include: [
        '@oddbird/popover-polyfill',
        'gsap',
        'gsap/ScrollTrigger',
        'interestfor',
      ],
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "@/assets/css/query.scss" as *;',
        },
      },
    },
  },

  hooks: {
    // IPX reads the cache directly. Publish only the generated previews.
    'nitro:init'(nitro) {
      nitro.options.publicAssets = nitro.options.publicAssets.filter(asset => asset.dir !== imageCache)
      // Keep the crawler from serving stale pages from a prior static export on Vercel.
      nitro.hooks.hook('prerender:config', (config) => {
        config.output = { ...config.output, publicDir: nitro.options.output.publicDir }
      })
    },
    // Remove once Nuxt passes dev.sourcemap.css directly (nuxt/nuxt#37334).
    'vite:extendConfig'(config) {
      if (config.css?.devSourcemap === undefined) return
      config.dev ??= {}
      config.dev.sourcemap ??= {}
      if (typeof config.dev.sourcemap === 'object') {
        config.dev.sourcemap.css ??= config.css.devSourcemap
      }
      delete config.css.devSourcemap
    },
  },

  // i18n (v9)
  i18n: {
    strategy: 'prefix_except_default',
    langDir: '',
    locales: [
      { code: 'fa', language: 'fa-IR', name: 'Farsi', file: 'fa.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    defaultLocale: 'en',
    detectBrowserLanguage: false,
    baseUrl: 'https://yrlp.ir',
    vueI18n: './i18n.config.js',
    compilation: {
      strictMessage: false,
    },
    bundle: {
      optimizeTranslationDirective: false,
    },
  },

  // Preserve links to the former English URLs, including on static hosting.
  routeRules: {
    '/en': { redirect: { to: '/', statusCode: 301 }, prerender: true },
    '/en/projects': { redirect: { to: '/projects', statusCode: 301 }, prerender: true },
    '/en/blog': { redirect: { to: '/blog', statusCode: 301 }, prerender: true },
  },

  // The sitemap module discovers page images and language alternatives during generation.
  sitemap: {
    xsl: false,
    urls: ['/', '/fa', '/projects', '/fa/projects', '/blog', '/fa/blog'],
  },

  // Robots (v5+)
  robots: {
    groups: [
      {
        userAgent: ['*'],
        allow: ['/'],
      },
    ],
  },

  devtools: {
    enabled: process.env.NODE_ENV === 'development',
  },
})
