# YRlp Portfolio

My personal website and portfolio, designed in Figma and implemented by me. It
represents my work as Yousef Roshandel (YRlp), a Front-end
Developer and UI/UX Designer, and was one of my first projects after learning
Vue.js. The site was originally built with Nuxt 2, later upgraded to the latest
Nuxt version, and currently runs on Nuxt 4.

Website: https://yrlp.ir

![Yousef Roshandel's Website](public/images/projects/yrlp-website-ss1-min.webp "Yousef Roshandel's Website")

## Development

Requires Node.js 22.23.4+, 24.22.1+, or 26.12.1+ (including the October 2026 security fixes).
Run `nvm install` to install and select the version in `.nvmrc`.

```bash
# install dependencies
npm install

# start the development server
npm run dev

# run UI regression tests
npm test

# build for production
npm run build

# preview the production build
npm run start

# generate the static site
npm run generate

# publish the generated site to GitHub Pages
npm run deploy
```

## Responsive images

Run `npm run generate` to create the static Nuxt Image previews. The build
downloads supported project and blog covers from Dribbble, Virgool and GitHub
into `.data/card-images/`. Only the generated sizes ship with the site.
New posts discovered in the browser use their original cover URL until the
next build. Development also uses the original remote URLs.

## Writing project pages

Edit the article in `content/projects/<slug>/en.md` or `fa.md`. See the
[English Lunelio article](content/projects/lunelio/en.md) and its
[Persian translation](content/projects/lunelio/fa.md) for working examples.

1. In [data/projects.json](data/projects.json), give the project a unique
   `slug` such as `my-app`. The card will open `/projects/my-app` or
   `/fa/projects/my-app`. Cards without a slug still open their external link.
2. Keep the shared title, year, cover, icon, tags, links and optional screenshot
   paths and sizes in that JSON entry. Put local images in
   `public/images/projects/my-app/` and use paths starting at `/images/`.
   Set `imageWidth` and `imageHeight` to the cover's original pixel dimensions.
   Nuxt Image generates smaller WebP previews at build time. Use `imageWidths`
   to limit the card variants if a resized file exceeds the original size.
3. Create both `content/projects/my-app/en.md` and `content/projects/my-app/fa.md`.
   Translate the values and article body, keeping the field names and screenshot
   keys the same. Run `npm test` to check both languages.

### Markdown example

```md
---
description: "A short summary for the project header and search results."
intro: "An optional second sentence for the header."
coverAlt: "The app’s weekly calendar on a phone"
coverCaption: "Weekly calendar"
platform: "Mobile"
tools: "Figma"
---

This introduction appears beside the project facts.

<!--more-->

### Design decisions

1. **Start with the week.** Show upcoming appointments first.
2. Keep the [design notes](https://example.com/) easy to find.

![Weekly view](/images/projects/my-app/week.webp "Calendar preview"){width="1200" height="900"}

Watch the demo below.

::youtube{id="VIDEO_ID" title="Calendar walkthrough"}
::
```

The page supplies the project title and “About the project” heading. Put
`<!--more-->` on its own line to switch from the introduction beside the facts
to the full content width. Without it, the entire article stays beside the facts.

Images and videos are optional and can appear anywhere in the article. Use
the actual image dimensions to reserve space while loading. The first top-level
YouTube block supplies the “Watch demo” button. Inline images open independently
of the screenshot gallery.

For a gallery, give each screenshot in `data/projects.json` a unique `key`,
`src`, `width` and `height`. Add the matching key to the Markdown front matter
in both languages. For a screenshot with the key `calendar`, use this structure.

```yaml
screenshots:
  calendar:
    alt: "A calendar with two appointments on Friday"
    caption: "Weekly view"
```

## Built with

- [Nuxt 4](https://nuxt.com/) — application framework and routing.
- [Nuxt Content](https://content.nuxt.com/) — localized Markdown project articles.
- [Vue.js](https://vuejs.org/) — component-based UI development.
- [GSAP](https://gsap.com/) — page and scroll animations.
- [Sass](https://sass-lang.com/) — maintainable responsive styling.
- [Nuxt i18n](https://i18n.nuxtjs.org/) — Persian and English localization.
- [Nuxt Sitemap](https://nuxtseo.com/docs/sitemap) — sitemap generation.
- [Nuxt Robots](https://nuxtseo.com/docs/robots) — crawler directives.
- [Font Awesome](https://fontawesome.com/) — interface icons.

## Features

- Responsive layout for desktop, tablet, and mobile screens.
- Full Persian (Farsi) and English language support.
- Dark theme by default, with saved light and system theme options.
- Portfolio projects, blog posts, skills, experience, and contact information.
