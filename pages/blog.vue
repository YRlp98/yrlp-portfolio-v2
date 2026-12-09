<template>
  <div class="blog-container default-margin" :style="{ direction: `${changeDirection(activeLang)}` }">
    <h1 class="title">{{ $t("blog") }}</h1>
    <div class="blog-cards">
      <BlogCard class="blogCard" v-for="blog in blogs" :key="blog.link" :blog="blog" />
    </div>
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
    useSiteSeo('blog', blogs)

    return {
      changeDirection,
      activeLang: computed(() => i18n.locale.value),
      blogs,
    }
  },

};
</script>

<style lang="scss" scoped>
.blog-container {
  display: flex;
  flex-direction: column;
  direction: rtl;
  padding-bottom: 100px;

  .title {
    margin-top: 250px;
    font-size: 2.125rem;
    font-weight: bold;
    color: var(--gray-1);
  }

  .blog-cards {
    margin-top: 80px;
    display: grid;
    gap: 30px;
    grid-template-columns: 1fr;

    .blogCard {
      width: 100%;
    }

    @include mediaQueryMin("md") {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include mediaQueryMin("xl") {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
}
</style>
