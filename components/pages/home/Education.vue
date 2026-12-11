<template>
  <div class="education-container">
    <div class="education">
      <HomeTitle :title="$t('education')" />
      <div class="education-carts">
        <div v-for="degree in education" :key="degree.title" class="education-column">
          <IconListCard class="iconListCard" :title="$t(degree.title)"
            :description="$t(degree.dates)" :link="degree.link" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { education } from "~/data/education";
import HomeTitle from "./HomeTitle.vue";
import IconListCard from "~/components/widgets/IconListCard.vue";

export default {
  name: "Education",
  components: {
    HomeTitle,
    IconListCard,
  },
  setup() {
    return { education: [...education].reverse() };
  },
};
</script>

<style lang="scss" scoped>
.education-container {
  .education {
    display: flex;
    flex-direction: column;

    .education-carts {
      margin-top: 40px;

      .iconListCard {
        margin-top: 40px;
      }
    }
  }
}

// Tablet
@include mediaQueryMin("md") {
  .education-container {
    .education-carts {
      display: flex;
      flex-direction: row-reverse;
      gap: 40px;

      .education-column {
        display: flex;
        flex-direction: column;
        flex: 1 1 0;
        min-inline-size: 0;
      }
    }
  }
}
</style>
