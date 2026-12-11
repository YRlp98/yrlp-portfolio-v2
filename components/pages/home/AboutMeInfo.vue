<template>
  <div class="aboutMeInfo-container">
    <div class="items">
      <div class="item">
        <AppImage src="/icons/calendar.svg" alt="Birthday" />
        {{ $t("homePageAboutMeBirthday") }}
      </div>
      <a class="item" href="https://en.wikipedia.org/wiki/Iran" target="_blank">
        <AppImage src="/icons/location.svg" alt="Location" />
        {{ $t("iran") }}</a>
      <a class="item" :href="`mailto:${$t('emailAddress')}`" target="_blank">
        <AppImage src="/icons/email.svg" alt="Email" />
        <bdi dir="ltr">{{ $t("emailAddress") }}</bdi></a>
      <a class="item" href="https://t.me/YRlp98" target="_blank">
        <AppImage src="/icons/telegram.svg" alt="Telegram" />
        <bdi dir="ltr">{{ $t("telegramId") }}</bdi></a>
    </div>
  </div>
</template>

<script>
export default {
  name: "AboutMeInfo",
};
</script>

<style lang="scss" scoped>
.aboutMeInfo-container {
  .items {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    border-inline-start: 1px solid var(--green-1);
    padding-inline-start: 20px;

    .item {
      display: inline-flex;
      justify-content: center;
      text-decoration: none;
      font-size: 0.938rem;
      color: var(--color-text);
      cursor: pointer;
      margin: 7.5px 0;
      transition: transform 0.3s ease;

      img {
        height: 17px;
        width: 17px;
        margin-inline-end: 10px;
        filter: var(--icon-monochrome-filter);
      }

      &:hover {
        transform: scale(1.1);
      }
    }
  }
}
</style>
