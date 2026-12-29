<template>
  <nuxt-link class="button textOnlyButton" :to="$localePath(link)">{{ text }}</nuxt-link>
</template>


<script>
export default {
  name: "TextOnlyButton",
  props: {
    text: {
      type: String,
      required: true,
      default: "Button",
    },
    link: {
      type: String,
      required: true,
    },
  },
};
</script>
