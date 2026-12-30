<template>
  <a :href="articleLink" target="_blank" rel="noopener noreferrer" class="blogCard-container card-link">
    <div class="blogCard">
      <AppImage :src="blog.image" :alt="blogText.alt" :lang="blogText.language"
        sizes="(min-width: 1280px) 387px, (min-width: 768px) 48vw, 100vw"
        :loading="priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : undefined" decoding="async" />
      <div class="blogCard-info">
        <h2 :lang="blogText.language" :dir="textDirection">{{ blogText.title }}</h2>
        <p :lang="blogText.language" :dir="textDirection">{{ blogText.description }}</p>
        <div v-if="blog.publishedAt || blog.likeCount != null || blog.commentCount != null" class="blogCard-stats">
          <span v-if="blog.likeCount != null" role="img"
            :aria-label="$t('blogLikeCount', { count: $n(blog.likeCount) }, blog.likeCount)">
            <i class="fa-solid fa-heart" aria-hidden="true"></i>
            <span aria-hidden="true">{{ $n(blog.likeCount) }}</span>
          </span>
          <span v-if="blog.commentCount != null" role="img"
            :aria-label="$t('blogCommentCount', { count: $n(blog.commentCount) }, blog.commentCount)">
            <i class="fa-solid fa-comment" aria-hidden="true"></i>
            <span aria-hidden="true">{{ $n(blog.commentCount) }}</span>
          </span>
          <time v-if="publishedDate" :datetime="blog.publishedAt">{{ publishedDate }}</time>
        </div>
      </div>
    </div>
  </a>
</template>

<script>
import { blogArticleLink, localizeBlogPost } from "~/utils/localize-blog-post.js";

export default {
  name: "BlogCard",
  props: {
    priority: Boolean,
    blog: {
      type: Object,
      required: true,
    },
  },
  setup(props) {
    const { locale } = useI18n();
    const articleLink = computed(() => blogArticleLink(props.blog.link, locale.value));
    const blogText = computed(() => localizeBlogPost(props.blog, locale.value));
    const textDirection = computed(() => blogText.value.language === "fa" ? "rtl" : "ltr");

    const publishedDate = computed(() => {
      if (!props.blog.publishedAt) return "";
      const date = new Date(props.blog.publishedAt);
      return date.toLocaleDateString(locale.value, { dateStyle: "medium", timeZone: "UTC" });
    });

    return { articleLink, blogText, textDirection, publishedDate };
  },
};
</script>

<style lang="scss" scoped>
.blogCard-container {
  flex-direction: column;
  background: var(--color-surface-elevated);
  box-shadow: var(--shadow-card);

  .blogCard {
    flex: 1;
    display: flex;
    flex-direction: column;

    img {
      flex: none;
      width: 100%;
      height: 225px;
      object-fit: cover;
      border-radius: var(--radius-default) var(--radius-default) 0 0;
    }

    .blogCard-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      width: 100%;
      box-sizing: border-box;
      padding: 20px;
      z-index: 9;

      h2,
      p {
        text-align: start;
        display: -webkit-box;
        line-clamp: 2;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        text-overflow: ellipsis;
        overflow: hidden;
        max-width: 90%;
      }

      h2 {
        color: var(--color-text);
        font-size: 1.375rem;
      }

      p {
        margin-top: 20px;
        font-size: 1rem;
        color: var(--color-text-muted);
      }
    }

    .blogCard-stats {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.875rem;
      margin-block-start: auto;
      padding-block-start: 1.5rem;
      color: var(--color-text-muted);
      font-size: 0.875rem;

      time {
        margin-inline-start: auto;
        white-space: nowrap;
      }

      > span {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;

        > span {
          line-height: 1;
          text-box: trim-both cap alphabetic;
        }
      }
    }
  }
}
</style>
