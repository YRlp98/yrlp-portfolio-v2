<template>
  <div class="imageListCard-container">
    <a class="imageListCard" :href="link" target="_blank" rel="noopener noreferrer">
      <div class="image">
        <AppImage :src="imageUrl" :alt="imageAlt" :width="imageSize" :height="imageSize"
          sizes="50px" :widths="[50, 100, 150]" loading="lazy" decoding="async" />
      </div>
      <TitleSubCard class="titleSubCard" :title="title" :description="description" icon="line" />
    </a>
  </div>
</template>


<script>
import TitleSubCard from "~/components/widgets/TitleSubCard.vue";

export default {
  name: "ImageListCard",
  components: {
    TitleSubCard,
  },
  props: {
    imageSize: {
      type: Number,
      default: 50,
    },
    link: {
      type: String,
      required: false,
      default: "/",
    },
    imageUrl: {
      type: String,
      required: true,
      default: "https://s21.picofile.com/file/8444387576/xeniac_logo.png",
    },
    imageAlt: {
      type: String,
      required: false,
    },
    title: {
      type: String,
      required: true,
      default: "Title",
    },
    description: {
      type: String,
      required: true,
      default: "Description",
    },
  },
};
</script>

<style lang="scss" scoped>
.imageListCard-container {
  display: flex;
  justify-content: flex-end;

  .imageListCard {
    display: flex;
    max-inline-size: 100%;
    min-inline-size: 0;
    gap: 15px;
    flex-direction: row-reverse;
    justify-content: flex-end;
    align-items: center;
    text-decoration: none;
    cursor: pointer;
    transition: filter 0.3s ease, opacity 0.3s ease;

    &:hover {
      filter: drop-shadow(0 0 0.75rem rgba(53, 233, 37, 0.45));
      opacity: 0.95;
    }

    .image {
      flex: 0 0 50px;
    }

    img {
      height: 50px;
      width: 50px;
      border-radius: 4px;
    }

    .titleSubCard {
      min-inline-size: 0;
    }
  }
}
</style>
