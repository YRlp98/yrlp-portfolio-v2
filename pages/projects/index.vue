<template>
  <div class="projects-container collection-page default-margin" :style="{ direction: `${changeDirection(activeLang)}` }">
    <h1 class="title">{{ $t("projects") }}</h1>
    <div class="filter" :style="{ direction: `${changeDirection(activeLang)}` }">
      <p>{{ $t("show") }}:</p>
      <ul>
        <li v-for="(tag, index) in tags" :key="index">
          <button type="button" :aria-pressed="activeTag === tag.key"
            :style="{ '--tag-color': tag.color }" @click="onClick(tag.key)">
            {{ tag.name }}
          </button>
        </li>
      </ul>
    </div>
    <div class="projects-cards card-grid">
      <ProjectCard v-for="(project, index) in filteredProjects" :key="project.link" :project="project" :priority="index === 0" />
    </div>
    <output class="project-count">{{ $t('projectCount', { count: $n(filteredProjects.length) }, filteredProjects.length) }}</output>
  </div>
</template>

<script>
import ProjectCard from "~/components/widgets/ProjectCard.vue";
import projects from "~/data/projects.json";

export default {
  name: "projects",
  components: { ProjectCard },
  setup() {
    const { changeDirection } = useDirection()
    const i18n = useI18n()

    useSiteSeo('projects')

    return {
      changeDirection,
      activeLang: computed(() => i18n.locale.value),
    }
  },

  data() {
    return {
      projects,
    };
  },
  methods: {
    onClick(tag) {
      this.$router.push({
        query: { ...this.$route.query, tag: tag === "All" ? undefined : tag },
      });
    },
  },
  computed: {
    activeTag() {
      const key = this.$route.query.tag;
      return this.tags.some(tag => tag.key === key) ? key : "All";
    },
    tags() {
      return [
        { key: "All", name: this.$t("All"), color: "var(--color-text)" },
        { key: "Designing", name: this.$t("Designing"), color: "var(--tag-design)" },
        { key: "Web", name: this.$t("Web"), color: "var(--tag-web)" },
        { key: "Mobile", name: this.$t("Mobile"), color: "var(--tag-mobile)" },
        { key: "Media", name: this.$t("Media"), color: "var(--color-accent)" },
        { key: "Others", name: this.$t("Others"), color: "var(--tag-other)" },
      ];
    },
    filteredProjects() {
      if (this.activeTag === "All") {
        return this.projects;
      }
      return this.projects.filter((project) => {
        return project.tags.some((tag) => tag.value === this.activeTag);
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.projects-container {
  .filter {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 25px;
    line-height: 1.4;

    p {
      color: var(--gray-1);
      font-size: 1rem;
      white-space: nowrap;
    }

    ul {
      display: flex;
      flex-wrap: wrap;
      list-style: none;
      justify-content: flex-start;
      align-items: center;
      gap: 20px;
      color: var(--gray-1);
      font-size: 1rem;

      button {
        display: flex;
        align-items: center;
        justify-content: center;
        font: inherit;
        color: inherit;
        background: transparent;
        min-height: 44px;
        margin: 0;
        padding: 0px 5px;
        border-radius: var(--radius-default);
        user-select: none;
        cursor: pointer;
        transition: background-color 0.3s ease, color 0.3s ease;

        &[aria-pressed="true"] {
          color: var(--tag-color);
          font-weight: bold;
        }

        &:hover {
          background-color: var(--green-1);
          color: var(--color-accent-contrast);
        }
      }
    }
  }

  @media (max-width: 767px) {
    .filter {
      flex-direction: column;
      align-items: stretch;

      p {
        font-size: 0.938rem;
      }

      ul {
        justify-content: flex-start;
        column-gap: 12px;
        row-gap: 12px;

        button {
          padding: 6px 9px;
          line-height: 1.4;
        }
      }
    }
  }

  .projects-cards { direction: ltr; }

  .project-count {
    margin-block-start: 2.5rem;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }
}
</style>
