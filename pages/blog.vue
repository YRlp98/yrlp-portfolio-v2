<template>
  <div class="blog-container collection-page default-margin" :style="{ direction: `${changeDirection(activeLang)}` }">
    <h1 class="title">{{ $t("blog") }}</h1>
    <div class="blog-cards card-grid">
      <BlogCard v-for="(blog, index) in blogs" :key="blog.link" :blog="blog" :priority="index === 0" />
    </div>
    <output class="collection-count">{{ $t('postCount', { count: $n(blogs.length) }, blogs.length) }}</output>
  </div>
</template>

<script>
import BlogCard from "~/components/widgets/BlogCard.vue";

export default {
  name: "Blog",
  components: { BlogCard },
  setup() {
    const { changeDirection } = useDirection()
    const i18n = useI18n()

    const blogs = useBlogPosts()
    useSiteSeo('blog', { blogPosts: blogs })

    return {
      changeDirection,
      activeLang: computed(() => i18n.locale.value),
      blogs,
    }
  },

};
</script>

<style scoped>
.blog-container { padding-bottom: 100px; }
.blog-cards { gap: 30px; }
</style>
