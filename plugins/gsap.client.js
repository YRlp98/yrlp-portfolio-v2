export default defineNuxtPlugin((nuxtApp) => {
  const routeBaseName = useRouteBaseName()
  addRouteMiddleware(async (to) => {
    if (routeBaseName(to) !== 'index' || nuxtApp.$gsap) return

    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ])
    gsap.registerPlugin(ScrollTrigger)
    nuxtApp.provide('gsap', gsap)
  }, { global: true })
})
