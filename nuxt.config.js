import { initialLoaderScript } from './utils/initial-loader.js'
import fallbackPosts from './data/blogs.json' with { type: 'json' }
import { fetchVirgoolPosts } from './scripts/fetch-virgool-posts.js'

const blogPosts = process.env.NODE_ENV === 'production'
  ? await fetchVirgoolPosts().catch((error) => {
    console.warn(`Using saved blog posts: ${error.message}`)
    return fallbackPosts
  })
  : fallbackPosts

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-04-01',

  appConfig: { blogPosts },

  site: {
    url: 'https://yrlp.ir',
    name: 'YRlp | Yousef Roshandel',
  },

  app: {
    head: {
      title: 'Yousef Roshandel | Front-End Developer & UI/UX Designer',
      htmlAttrs: {
        lang: 'en',
        'data-theme': 'dark',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        {
          name: 'description',
          content:
            'Yousef Roshandel is a passionate Front-End Developer and UI/UX Designer creating modern, user-friendly websites. یوسف روشندل، توسعه‌دهنده فرانت‌اند و طراح UI/UX با اشتیاق برای خلق تجربه‌های دیجیتال مدرن و کاربرپسند.',
        },
        { name: 'format-detection', content: 'telephone=no' },
        // Both tags must exist before the blocking theme script (priority 50) runs.
        { name: 'theme-color', content: '#131313', tagPriority: 48 },
        { name: 'color-scheme', content: 'dark', tagPriority: 49 },
        { name: 'apple-mobile-web-app-title', content: 'YRlp' },
        {
          property: 'og:title',
          content: 'Yousef Roshandel | Front-End Developer & UI/UX Designer',
        },
        {
          property: 'og:description',
          content:
            'Yousef Roshandel is a passionate Front-End Developer and UI/UX Designer creating modern, user-friendly websites. یوسف روشندل، توسعه‌دهنده فرانت‌اند و طراح UI/UX با اشتیاق برای خلق تجربه‌های دیجیتال مدرن و کاربرپسند.',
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

  // Plugins
  plugins: [
    // gsap.client.js is automatically client-only due to .client suffix
  ],

  // Auto import components
  components: true,

  // Modules
  modules: ['@nuxtjs/sitemap', '@nuxtjs/robots', '@nuxtjs/i18n', '@vercel/speed-insights'],

  // Vite: inject SCSS mixins globally (replaces @nuxtjs/style-resources)
  vite: {
    optimizeDeps: {
      include: [
        '@oddbird/popover-polyfill',
        '@vue/devtools-core',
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
