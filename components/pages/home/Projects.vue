<template>
  <div class="projects-container collection-preview" id="homeProjects">
    <h2 class="default-margin" :style="{ textAlign: `${changeAlign(activeLang)}` }">
      {{ $t("projects") }}
    </h2>
    <div class="projects collection-body default-margin">
      <div class="projects-cards card-grid">
        <ProjectCard v-for="project in projects" :key="project.link" :project="project" />
      </div>
      <div>
        <TextOnlyButton :text="$t('viewAll')" link="/projects" />
      </div>
    </div>
    <TitleBackground title="Projects" class="titleBackground" vertical />
  </div>
</template>

<script>
import ProjectCard from "../../widgets/ProjectCard.vue";
import TitleBackground from "../../../components/backgrounds/TitleBackground.vue";
import TextOnlyButton from "../../widgets/TextOnlyButton.vue";

import projects from "~/data/projects.json";

export default {
  name: "Projects",
  components: {
    ProjectCard,
    TitleBackground,
    TextOnlyButton,
  },
  setup() {
    const { changeAlign } = useDirection()
    const i18n = useI18n()
    return {
      changeAlign,
      activeLang: computed(() => i18n.locale.value),
    }
  },
  data() {
    return {
      projects: projects.slice(0, 6),
    };
  },
};
</script>
