<template>
  <div class="socialNetwork-container">
    <div class="items">
      <a :href="profileLinks.linkedin" target="_blank" rel="me noopener noreferrer">
        <AppImage src="/icons/linkedin.svg" :alt="$t('socialProfileAlt', { network: 'LinkedIn' })" /></a>
      <a :href="profileLinks.github" target="_blank" rel="me noopener noreferrer">
        <AppImage src="/icons/github.svg" :alt="$t('socialProfileAlt', { network: 'GitHub' })" /></a>
      <a href="https://dribbble.com/YRlp98" target="_blank" rel="me noopener noreferrer">
        <AppImage src="/icons/dribbble.svg" :alt="$t('socialProfileAlt', { network: 'Dribbble' })" /></a>
      <a href="https://www.behance.net/yrlp98" target="_blank" rel="me noopener noreferrer">
        <AppImage src="/icons/behance.svg" :alt="$t('socialProfileAlt', { network: 'Behance' })" /></a>
      <a href="https://unsplash.com/@yrlp98" target="_blank" rel="me noopener noreferrer">
        <AppImage src="/icons/unsplash.svg" :alt="$t('socialProfileAlt', { network: 'Unsplash' })" /></a>
      <a href="https://x.com/YRlp98" target="_blank" rel="me noopener noreferrer">
        <AppImage src="/icons/x.svg" :alt="$t('socialProfileAlt', { network: 'X' })" /></a>
      <!-- <a
        href="https://www.youtube.com/channel/UCZd51HzXf_YThh9wfZy_1YA"
        target="_blank"
      >
        <img src="/icons/youtube.svg" alt="Youtube"
      /></a> -->
      <!-- <a href="https://www.facebook.com/YRlp98/" target="_blank">
        <img src="/icons/facebook.svg" alt="Facebook"
      /></a> -->
      <!-- <a href="https://www.instagram.com/y.rlp/" target="_blank">
        <img src="/icons/instagram.svg" alt="Instagram"
      /></a> -->
    </div>
  </div>
</template>

<script>
import { profileLinks } from "~/utils/site";

export default {
  name: "SocialNetwork",
  setup() {
    return { profileLinks };
  },
};
</script>

<style lang="scss" scoped>
.socialNetwork-container {
  .items {
    display: flex;
    flex-direction: row;
    justify-content: flex-start;
    align-items: center;
    direction: ltr;
    height: 0;

    a {
      margin-right: 20px;
      transition: transform 0.3s ease;

      img {
        width: 20px;
        height: 20px;
        filter: var(--icon-monochrome-filter);
      }

      &:hover {
        transform: scale(1.1);
      }
    }
  }
}
</style>
