import { homeSeoContent, profileImage, siteUrl } from '~/utils/site'
import { localizeBlogPost } from '~/utils/localize-blog-post.js'

const seoContent = {
  home: homeSeoContent,
  projects: {
    en: {
      title: 'Yousef Roshandel Projects | YRlp',
      description:
        'Explore web development, front-end, UI/UX, and software projects by Yousef Roshandel (YRlp98).',
    },
    fa: {
      title: 'پروژه‌های یوسف روشندل | YRlp',
      description:
        'نمونه‌کارهای یوسف روشندل (YRlp98) در توسعهٔ وب، فرانت‌اند، طراحی رابط و تجربهٔ کاربری و توسعهٔ نرم‌افزار را ببینید.',
    },
  },
  blog: {
    en: {
      title: 'Yousef Roshandel Blog | YRlp',
      description:
        'Read articles and notes about front-end development, web technologies, UI/UX design, and software by Yousef Roshandel.',
    },
    fa: {
      title: 'بلاگ یوسف روشندل | YRlp',
      description:
        'مقاله‌ها و یادداشت‌های یوسف روشندل دربارهٔ توسعهٔ فرانت‌اند، فناوری‌های وب، طراحی رابط و تجربهٔ کاربری و نرم‌افزار.',
    },
  },
}

const keywords = {
  en: 'YRlp, YRlp98, Yousef, Roshandel, Yousef Roshandel, YR, Y.R, Developer, Designer, Front-end Developer, Frontend Developer, Web Developer, Web Designer, UI/UX Designer, JavaScript Developer, Vue.js Developer, Nuxt.js Developer, Node.js Developer, Software Engineer, Responsive Web Design, Web Portfolio, Developer Portfolio, Iran Developer, Arak Developer',
  fa: 'YRlp, YRlp98, YR, Y.R, یوسف, روشندل, یوسف روشندل, توسعه‌دهنده, طراح, توسعه‌دهنده فرانت‌اند, برنامه‌نویس فرانت‌اند, توسعه‌دهنده وب, طراح وب, طراح UI/UX, برنامه‌نویس جاوااسکریپت, برنامه‌نویس Vue.js, برنامه‌نویس Nuxt.js, برنامه‌نویس Node.js, مهندس نرم‌افزار, طراحی وب واکنش‌گرا, نمونه کار, رزومه برنامه‌نویس, توسعه‌دهنده ایران, توسعه‌دهنده اراک',
}

export const useSiteSeo = (page, { blogPosts, project, article } = {}) => {
  const route = useRoute()
  const routeBaseName = useRouteBaseName()
  const localePath = useLocalePath()
  const { locale, t } = useI18n()
  const currentLocale = computed(() => (locale.value === 'en' ? 'en' : 'fa'))
  const currentContent = computed(() => project ? {
    title: `${project.title} | ${t('homePageName')}`,
    description: article.value.description,
  } : seoContent[page][currentLocale.value])
  const pageRoute = computed(() => ({ name: routeBaseName(route), params: route.params }))
  const englishUrl = computed(() => `${siteUrl}${localePath(pageRoute.value, 'en')}`)
  const farsiUrl = computed(() => `${siteUrl}${localePath(pageRoute.value, 'fa')}`)
  const canonicalUrl = computed(() => currentLocale.value === 'en' ? englishUrl.value : farsiUrl.value)
  const cover = computed(() => {
    if (project) return {
      image: new URL(project.image, siteUrl).href,
      alt: article.value.meta.coverAlt || project.alt,
    }
    const post = blogPosts?.value.find(post => post.image)
    return post && localizeBlogPost(post, currentLocale.value)
  })
  const previewUrl = computed(() => cover.value?.image ?? profileImage.url)
  const previewAlt = computed(() => cover.value?.alt || t('profileImageAlt'))

  useHead(() => ({
    title: currentContent.value.title,
    meta: [
      { name: 'description', content: currentContent.value.description },
      { name: 'keywords', content: [currentContent.value.keywords, keywords[currentLocale.value]].filter(Boolean).join(', ') },
      { name: 'author', content: 'Yousef Roshandel' },
      { name: 'creator', content: 'Yousef Roshandel' },
      { name: 'publisher', content: 'YRlp' },
      { name: 'robots', content: 'index, follow' },
      { name: 'googlebot', content: 'index, follow, max-image-preview:large' },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: currentContent.value.title },
      { property: 'og:description', content: currentContent.value.description },
      { property: 'og:url', content: canonicalUrl.value },
      { property: 'og:site_name', content: 'YRlp | Yousef Roshandel' },
      { property: 'og:locale', content: currentLocale.value === 'en' ? 'en_US' : 'fa_IR' },
      { property: 'og:locale:alternate', content: currentLocale.value === 'en' ? 'fa_IR' : 'en_US' },
      { property: 'og:image', content: previewUrl.value },
      ...(!cover.value ? [
        { property: 'og:image:type', content: 'image/webp' },
        { property: 'og:image:width', content: String(profileImage.width) },
        { property: 'og:image:height', content: String(profileImage.height) },
      ] : []),
      { property: 'og:image:alt', content: previewAlt.value },
      { name: 'twitter:card', content: cover.value ? 'summary_large_image' : 'summary' },
      { name: 'twitter:title', content: currentContent.value.title },
      { name: 'twitter:description', content: currentContent.value.description },
      { name: 'twitter:creator', content: '@YRlp98' },
      { name: 'twitter:image', content: previewUrl.value },
      { name: 'twitter:image:alt', content: previewAlt.value },
    ],
    link: [
      { rel: 'canonical', href: canonicalUrl.value },
      { rel: 'alternate', hreflang: 'fa', href: farsiUrl.value },
      { rel: 'alternate', hreflang: 'en', href: englishUrl.value },
      { rel: 'alternate', hreflang: 'x-default', href: englishUrl.value },
    ],
    script: [
      {
        key: 'page-schema',
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': page === 'home' ? 'ProfilePage' : project ? 'WebPage' : 'CollectionPage',
          '@id': `${canonicalUrl.value}#webpage`,
          url: canonicalUrl.value,
          name: currentContent.value.title,
          description: currentContent.value.description,
          inLanguage: currentLocale.value,
          isPartOf: { '@id': `${siteUrl}/#website` },
          primaryImageOfPage: cover.value?.image ?? { '@id': profileImage['@id'] },
          ...(page === 'home'
            ? { mainEntity: { '@id': `${siteUrl}/#person` } }
            : { about: { '@id': `${siteUrl}/#person` } }),
        }),
      },
    ],
  }))
}
