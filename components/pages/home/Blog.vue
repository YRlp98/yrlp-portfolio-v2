<template>
  <div class="blog-container collection-preview" id="homeBlog">
    <h2 class="default-margin" :style="{ textAlign: `${changeAlign(activeLang)}` }">
      {{ $t("blog") }}
    </h2>
    <div class="blog collection-body default-margin">
      <div class="blog-cards card-grid">
        <BlogCard v-for="blog in blogs" :key="blog.link" :blog="blog" />
      </div>
      <div>
        <TextOnlyButton :text="$t('viewAll')" link="/blog" />
      </div>
    </div>
    <TitleBackground title="Blog" class="titleBackground" vertical />
  </div>
</template>


<script>
import BlogCard from "../../widgets/BlogCard.vue";
import TitleBackground from "../../../components/backgrounds/TitleBackground.vue";
import TextOnlyButton from "../../widgets/TextOnlyButton.vue";

export default {
  name: "Blog",
  components: {
    BlogCard,
    TitleBackground,
    TextOnlyButton,
  },
  setup() {
    const { changeAlign } = useDirection()
    const i18n = useI18n()
    const posts = useBlogPosts()
    return {
      changeAlign,
      activeLang: computed(() => i18n.locale.value),
      blogs: computed(() => posts.value.slice(0, 3)),
    }
  },
};
</script>

<style scoped>
.blog-cards { direction: rtl; }
</style>
