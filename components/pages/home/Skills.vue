<template>
  <div class="skills-container" id="homeSkills">
    <WaveBackground class="section-wave section-wave--top" />
    <div class="main-skills-container default-margin">
      <h2 :style="{ textAlign: `${changeAlign(activeLang)}` }">
        {{ $t("homePageSkillsMain") }}
      </h2>
      <div class="main-skills">
        <div v-for="group in mainSkillGroups" :key="group.icon" class="skills">
          <IconTitle class="iconTitle" :color="group.color" :icon="group.icon" :alt="group.iconAlt" :title="group.title" />
          <SkillProgress class="skillProgress" v-for="skill in group.skills" :key="skill.id" :skill="skill"
            :color="group.color" />
        </div>
      </div>
    </div>
    <div class="other-skills-container default-margin">
      <h2 :style="{ textAlign: `${changeAlign(activeLang)}` }">
        {{ $t("homePageSkillsOther") }}
      </h2>
      <div class="other-skills">
        <div v-for="group in otherSkillGroups" :key="group.icon" class="skills">
          <IconTitle class="iconTitle" :color="group.color" :icon="group.icon" :alt="group.iconAlt" :title="group.title" />
          <SkillSimple class="skillSimple" v-for="skill in group.skills" :key="skill.id" :skill="skill" />
        </div>
        <div class="skills">
          <IconTitle class="iconTitle" color="#279BDD" icon="language" alt="languages" title="languages" />
          <div v-for="(language, index) in languageSkills" :key="language.title" class="languages"
            :class="{ lanMargin: index === 0 }">
            <h4>. {{ language.title }}</h4>
            <p>({{ language.level }})</p>
          </div>
        </div>
      </div>
    </div>
    <WaveBackground class="section-wave section-wave--bottom" />
    <TitleBackground class="titleBackground" title="skills" vertical />
  </div>
</template>


<script>
import { mainSkillGroups, otherSkillGroups, languageSkills } from "~/data/skills";
import WaveBackground from "../../backgrounds/WaveBackground.vue";
import IconTitle from "../../widgets/iconTitle.vue";
import SkillProgress from "./SkillProgress.vue";
import SkillSimple from "./SkillSimple.vue";
import TitleBackground from "../../backgrounds/TitleBackground.vue";

export default {
  name: "Skills",
  components: {
    WaveBackground,
    IconTitle,
    SkillProgress,
    SkillSimple,
    TitleBackground,
  },
  setup() {
    const { changeAlign } = useDirection()
    const i18n = useI18n()
    return {
      changeAlign,
      activeLang: computed(() => i18n.locale.value),
      mainSkillGroups,
      otherSkillGroups,
      languageSkills,
    }
  },
};
</script>


<style lang="scss" scoped>
.skills-container {
  padding: clamp(2rem, 4dvw, 5rem) 0;
  background: var(--color-section-surface);
  position: relative;
  display: flex;
  flex-direction: column;

  .section-wave {
    position: absolute;
    inset-inline: 0;
  }

  .section-wave--top {
    bottom: calc(100% - 1px);
  }

  .section-wave--bottom {
    top: calc(100% - 1px);
    transform: rotate(180deg);
  }

  .main-skills-container {
    margin-top: 60px;
    margin-bottom: 60px;

    .main-skills {
      margin-top: 40px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      margin-right: 50%;
    }
  }

  .other-skills-container {
    margin-top: 60px;
    margin-bottom: 60px;

    .other-skills {
      margin-top: 40px;
      display: flex;
      flex-wrap: wrap;
      justify-tracks: flex-end;
      justify-content: space-between;

      .skills {
        margin: 0 5px;
      }
    }
  }

  h2 {
    font-size: 28px;
    color: var(--gray-1);
    text-align: right;
  }

  .skills {
    z-index: 2;
    margin-top: 20px;

    .iconTitle {
      margin-top: 40px;
    }

    .skillProgress {
      margin-top: 20px;
    }

    .skillSimple {
      margin-top: 10px;
    }

    .lanMargin {
      margin-top: 10px;
    }

    .languages {
      display: flex;
      flex-direction: row;
      align-items: center;
      padding-bottom: 6px;

      h4 {
        font-size: 1.125rem;
        color: var(--color-text);
      }

      p {
        font-size: 0.75rem;
        color: var(--color-text-muted);
        margin-left: 5px;
      }
    }
  }

  .titleBackground {
    --title-background-top: clamp(6rem, 13vw, 12rem);
  }
}
</style>
