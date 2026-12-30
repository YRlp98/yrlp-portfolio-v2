<template>
  <article class="portfolio-cv" :dir="locale === 'fa' ? 'rtl' : 'ltr'">
    <header class="cv-header">
      <p class="cv-name">{{ $t('homePageName') }}</p>
      <p class="cv-subtitle">{{ $t('profileRole') }}</p>
      <ul class="cv-contact">
        <li>{{ $t('iran') }}</li>
        <li><a :href="`mailto:${$t('emailAddress')}`" dir="ltr">{{ $t('emailAddress') }}</a></li>
        <li v-for="link in contactLinks" :key="link"><a :href="link" dir="ltr">{{ linkLabel(link) }}</a></li>
      </ul>
    </header>

    <section>
      <h2>{{ $t('cv.profile') }}</h2>
      <p>{{ $t('homePageAboutMeText') }}</p>
    </section>

    <section>
      <h2>{{ $t('experience') }}</h2>
      <div class="cv-experience">
        <div v-for="group in experienceGroups" :key="group.id">
          <h3 class="cv-group-title">{{ $t(group.title) }}</h3>
          <div v-for="job in group.companies" :key="job.company" class="cv-job">
            <h4><a :href="job.link">{{ $t(job.company) }}</a></h4>
            <p v-for="role in job.roles" :key="role.title" class="cv-dated-row">
              <span>{{ $t(role.title) }}</span>
              <span class="cv-dates">{{ $t(role.dates) }}</span>
            </p>
            <p class="cv-company-description">{{ $t(job.description) }}</p>
          </div>
        </div>
      </div>
    </section>

    <section>
      <h2>{{ $t('education') }}</h2>
      <p v-for="degree in education" :key="degree.title" class="cv-dated-row">
        <a :href="degree.link">{{ $t(degree.title) }}</a>
        <span class="cv-dates">{{ $t(degree.dates) }}</span>
      </p>
    </section>

    <section>
      <h2>{{ $t('skills') }}</h2>
      <dl class="cv-skills">
        <template v-for="group in skillGroups" :key="group.icon">
          <dt>{{ $t(group.titleKey) }}</dt>
          <dd><bdi dir="ltr">{{ group.skills.map(skill => skill.title).join(', ') }}</bdi></dd>
        </template>
        <dt>{{ $t('languages') }}</dt>
        <dd><bdi dir="ltr">{{ languageSkills.map(skill => `${skill.title} (${skill.level})`).join(', ') }}</bdi></dd>
      </dl>
    </section>

    <section class="cv-project-section">
      <h2>{{ $t('projects') }}</h2>
      <ul class="cv-projects">
        <li v-for="project in projects" :key="project.link">
          <a :href="project.link" lang="en" dir="ltr">{{ project.title }}</a>
          <span class="cv-project-tags">{{ project.tags.map(tag => $t(tag.value)).join($t('listSeparator')) }}</span>
        </li>
      </ul>
    </section>
  </article>
</template>

<script setup>
import { education } from '~/data/education'
import { experienceGroups } from '~/data/experience'
import projects from '~/data/projects.json'
import { languageSkills, mainSkillGroups, otherSkillGroups } from '~/data/skills'
import { profileLinks, siteUrl } from '~/utils/site'

const { locale } = useI18n()

const contactLinks = [siteUrl, profileLinks.github, profileLinks.linkedin]
const skillGroups = [...mainSkillGroups, ...otherSkillGroups]

function linkLabel(link) {
  return link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}
</script>

<style lang="scss" scoped>
.portfolio-cv {
  display: none;
}

@media print {
  #main-content .portfolio-cv {
    display: block;
    margin: 0;
    color: #182429;
    font: 10.5pt / 1.4 Arial, sans-serif;

    &[dir='rtl'] {
      font-family: PeydaWeb, Arial, sans-serif;
    }

    h2, h3, h4, p {
      margin: 0;
      line-height: inherit;
    }

    .cv-name {
      font-weight: bold;
      color: inherit;
      font-size: 30pt;
      line-height: 1.12;
    }

    h2 {
      margin-block-end: 6pt;
      padding-block-end: 3pt;
      border-block-end: 0.6pt solid #a9b9bd;
      color: #23525a;
      font-size: 12pt;
    }

    h3, h4 {
      font-size: 11pt;
    }

    p { font-size: inherit; }

    a {
      color: #23525a;
      text-decoration: none;
    }

    section {
      margin-block-start: 14pt;
    }

    .cv-header {
      padding-block-end: 10pt;
      border-block-end: 1.5pt solid #23525a;
    }

    .cv-subtitle {
      margin-block-start: 4pt;
      color: #23525a;
      font-size: 14pt;
    }

    .cv-contact {
      display: flex;
      flex-wrap: wrap;
      gap: 3pt 12pt;
      margin-block-start: 8pt;
      list-style: none;
      font-size: 9pt;
    }

    .cv-experience {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14pt;
    }

    .cv-group-title {
      margin-block-end: 4pt;
    }

    .cv-job, .cv-dated-row {
      break-inside: avoid;
    }

    .cv-job + .cv-job {
      margin-block-start: 8pt;
    }

    .cv-dated-row {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0 10pt;
    }

    .cv-dates, .cv-company-description, .cv-project-tags {
      color: #47585d;
      font-size: 9.5pt;
    }

    .cv-dates {
      white-space: nowrap;
    }

    .cv-skills {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 2pt 12pt;
    }

    .cv-skills dt, .cv-projects a {
      font-weight: 700;
    }

    .cv-project-section {
      break-inside: avoid;
    }

    .cv-projects {
      columns: 2;
      column-gap: 16pt;
      list-style: none;
    }

    .cv-projects li {
      break-inside: avoid;
      padding-block: 3pt;
      border-block-end: 0.5pt solid #d7e0e2;
    }

    .cv-projects a, .cv-project-tags {
      display: block;
    }

    .cv-projects a {
      font-family: Arial, sans-serif;
    }

    &[dir='rtl'] .cv-projects a {
      text-align: right;
    }
  }
}
</style>
