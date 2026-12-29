<script setup>
import ProjectDetail from '~/components/projects/ProjectDetail.vue'
import projects from '~/data/projects.json'

const route = useRoute()
const project = projects.find(item => item.slug && item.slug === route.params.slug)
if (!project) throw createError({ statusCode: 404, statusMessage: 'Project not found' })

const { locale } = useI18n()
const stem = `projects/${project.slug}/${locale.value}`
const { data: article, error } = await useAsyncData(stem, () =>
  queryCollection('projects').where('stem', '=', stem).first(),
)
if (error.value) throw error.value
if (!article.value) throw createError({ statusCode: 404, statusMessage: 'Project article not found' })

useSiteSeo('project', { project, article })
</script>

<template>
  <ProjectDetail :key="stem" :project="project" :article="article" />
</template>
