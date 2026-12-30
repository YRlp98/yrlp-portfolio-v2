<template>
  <NuxtLink :to="project.slug ? $localePath(`/projects/${project.slug}`) : project.link"
    :target="project.slug ? undefined : '_blank'" class="projectCard-container card-link">
    <AppImage :src="project.image" :alt="project.alt" :width="project.imageWidth" :height="project.imageHeight"
      :widths="project.imageWidths"
      sizes="(min-width: 1280px) 387px, (min-width: 768px) 48vw, 100vw"
      :loading="priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : undefined" decoding="async" />
    <div class="projectCard-info">
      <h2>{{ project.title }}</h2>
      <ProjectTags :tags="project.tags" />
    </div>
  </NuxtLink>
</template>

<script setup>
import ProjectTags from "./ProjectTags.vue";

defineProps({ project: Object, priority: Boolean });
</script>

<style lang="scss" scoped>
.projectCard-container {
  height: 215px;
  padding: 22px;
  align-items: flex-end;
  box-shadow: 0px 7px 10px rgba(black, 0.5);

  // Tablet
  @include mediaQueryMin("md") {
    height: 245px;
  }

  &:focus-visible {
    transform: translateY(10px);
  }

  &:hover,
  &:focus-visible {
    img {
      filter: blur(3px);
    }

    &:before {
      opacity: 1;
    }

    .projectCard-info {
      opacity: 1;
      transform: translateY(0px);
    }
  }

  &:before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background: rgba(black, 0.6);
    filter: blur(3px);
    z-index: 2;
    transition: opacity 0.5s;
    opacity: 0;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    position: absolute;
    top: 0;
    left: 0;
    border-radius: inherit;
    transition: filter 0.4s ease;
  }

  .projectCard-info {
    position: relative;
    z-index: 3;
    color: white;
    opacity: 0;
    transform: translateY(30px);
    transition: opacity 0.5s, transform 0.5s;

    h2 {
      font-size: 1.5rem;
      color: white;
    }

    .projectCard-tags {
      margin-top: 2.5px;
    }
  }
}
@media (hover: none) {
  .projectCard-container::before,
  .projectCard-container .projectCard-info {
    opacity: 1;
    transform: none;
  }
}
</style>
