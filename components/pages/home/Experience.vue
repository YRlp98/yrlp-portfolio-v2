<template>
  <div class="experience-container">
    <HomeTitle class="homeTitle" :title="$t('experience')" />

    <div v-for="group in experienceGroups" :key="group.id" class="experience" :class="group.id">
      <h3 class="catTitle">{{ $t(group.title) }}</h3>

      <template v-for="job in group.companies" :key="job.company">
        <ImageListCard class="imageListCard" :link="job.link" :imageUrl="job.image" :imageSize="job.imageSize"
          :imageAlt="job.imageAlt" :title="$t(job.company)" :description="$t(job.description)" />
        <div class="subExperiences">
          <TitleSubCard v-for="role in job.roles" :key="role.title" class="titleSubCard"
            :title="$t(role.title)" :description="$t(role.dates)" />
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { experienceGroups } from "~/data/experience";
import HomeTitle from "./HomeTitle.vue";
import ImageListCard from "~/components/widgets/ImageListCard.vue";
import TitleSubCard from "~/components/widgets/TitleSubCard.vue";

export default {
  name: "Experience",
  components: {
    HomeTitle,
    ImageListCard,
    TitleSubCard,
  },
  setup() {
    return { experienceGroups };
  },
};
</script>

<style lang="scss" scoped>
.experience-container {
  position: relative;
  display: flex;
  flex-direction: column;

  .experience {
    margin-top: 40px;

    .catTitle {
      font-size: 1.375rem;
      text-align: right;
    }

    .imageListCard {
      margin-top: 40px;
    }

    .subExperiences {
      margin-top: 25px;

      .titleSubCard {
        position: relative;
        margin-top: 15px;
        margin-right: 55px;

        &::after {
          content: "";
          position: absolute;
          z-index: 2;
          width: 8px;
          height: 8px;
          background-color: var(--color-text);
          right: -35px;
          top: 10px;
          border-radius: 50%;
        }

        &:not(:first-child):before {
          content: "";
          z-index: 1;
          position: absolute;
          height: 20px;
          width: 1px;
          right: -32px;
          top: 30px;
          background: var(--color-text);
        }
      }
    }
  }
}

// Tablet
@include mediaQueryMin("md") {
  .experience-container {
    position: relative;
    display: flex;
    flex-direction: column;

    .experience {
      position: relative;
    }

    .main {
      position: relative;
    }

    .other {
      position: absolute;
      top: 40px;
      right: 50%;
    }

    .catTitle {
      font-size: 1.375rem;
      text-align: right;
    }

    .imageListCard {
      margin-top: 40px;
    }

    .subExperiences {
      margin-top: 25px;

      .titleSubCard {
        position: relative;
        margin-top: 15px;
        margin-right: 55px;
      }
    }
  }
}
</style>
