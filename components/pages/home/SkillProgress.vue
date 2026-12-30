<template>
  <div class="skillProgress-container">
    <div class="skillProgress-title">
      <h4>. {{ skill.title }}</h4>
      <SkillHelp :skill="skill" />
    </div>
    <div class="skillProgress" role="meter" :aria-label="skill.title" :aria-valuenow="skill.width">
      <div :style="style" class="skillProgress-bar"></div>
    </div>
  </div>
</template>

<script>
import SkillHelp from "~/components/widgets/SkillHelp.vue";

export default {
  name: "SkillProgress",
  components: { SkillHelp },
  props: {
    skill: {
      type: Object,
    },
    color: {
      type: String,
      default: "#a0d039",
    },
  },
  computed: {
    style() {
      return {
        "background-color": this.color,
        width: `${this.skill.width}%`,
      };
    },
  },
};
</script>

<style lang="scss">
.skillProgress-container {
  .skillProgress-title {
    display: flex;
    max-inline-size: 16rem;
    flex-direction: row;
    justify-content: flex-start;
    align-items: center;
    gap: 4px;

    h4 {
      font-size: 1.125rem;
      text-wrap: balance;
      color: var(--color-text);
    }
  }

  .skillProgress {
    background-color: var(--gray-2);
    width: 200px;
    margin-top: 7px;

    .skillProgress-bar {
      text-align: right;
      height: 4px;
    }
  }
}
</style>
