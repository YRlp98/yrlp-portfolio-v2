<template>
  <section ref="iconBackground" :class="{ 'is-ready': isReady }" aria-hidden="true">
    <div class="icon-field" :style="fieldStyle" @click="onIconTap">
      <div class="row" v-for="row in rows" :key="row.id">
        <i v-for="icon in row.icons" :key="icon.id" :class="icon.className" aria-hidden="true"></i>
      </div>
    </div>
  </section>
</template>

<script>
const icons = [
  "yr-logo",
  "fa-solid fa-bug",
  "fa-solid fa-coffee",
  "fa-solid fa-code-branch",
  "fa-brands fa-apple",
  "fa-solid fa-graduation-cap",
  "fa-solid fa-laptop",
  "fa-solid fa-language",
  "fa-brands fa-figma",
  "fa-solid fa-paintbrush",
  "fa-solid fa-code",
  "fa-solid fa-rocket",
  "fa-solid fa-life-ring",
  "fa-solid fa-terminal",
  "fa-brands fa-square-js",
  "fa-brands fa-vuejs",
  "fa-brands fa-android",
  "fa-solid fa-gamepad",
  "fa-brands fa-git-alt",
  "fa-brands fa-hooli",
  "fa-brands fa-pied-piper-pp",
  "fa-solid fa-database",
  "fa-brands fa-microsoft",
  "fa-solid fa-pizza-slice",
  "fa-brands fa-stack-overflow",
  "fa-solid fa-desktop",
  "fa-brands fa-css3-alt",
  "fa-brands fa-html5",
  "fa-brands fa-chrome",
  "fa-brands fa-firefox-browser",
  "fa-brands fa-safari",
  "fa-brands fa-discord",
  "fa-brands fa-telegram",
  "fa-brands fa-slack",
  "fa-solid fa-envelope",
  "fa-brands fa-dribbble",
  "fa-brands fa-github",
  "fa-brands fa-spotify",
  "fa-brands fa-youtube",
  "fa-solid fa-mobile-screen-button",
  // "fa-brands fa-tailwind-css",
  "fa-brands fa-yahoo",
  "fa-brands fa-steam",
  "fa-solid fa-music",
  "fa-solid fa-face-smile",
  "fa-brands fa-sass",
  "fa-brands fa-node-js",
  "fa-brands fa-npm",
  "fa-brands fa-cloudflare",
  "fa-brands fa-linux",
  "fa-brands fa-ubuntu",
  "fa-brands fa-docker",
  "fa-brands fa-gitlab",
  "fa-brands fa-codepen",
  "fa-brands fa-dev",
  "fa-brands fa-free-code-camp",
  "fa-solid fa-server",
  "fa-solid fa-cloud",
  "fa-solid fa-cube",
  "fa-solid fa-microchip",
  "fa-solid fa-network-wired",
  "fa-solid fa-memory",
  "fa-solid fa-hard-drive",
  "fa-solid fa-wifi",
];

const ROTATION_RADIANS = Math.PI / 6;
const INITIAL_ROW_COUNT = 10;
const INITIAL_COLUMN_COUNT = 12;

const shuffle = (items) => {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
};

const createRows = (rowCount, columnCount, iconOrder = icons) =>
  Array.from({ length: rowCount }, (_, rowIndex) => ({
    id: `row-${rowIndex}`,
    icons: Array.from({ length: columnCount }, (_, iconIndex) => ({
      id: `row-${rowIndex}-icon-${iconIndex}`,
      className: iconOrder[(rowIndex * 7 + iconIndex) % iconOrder.length],
    })),
  }));

export default {
  name: "IconBackground",
  data() {
    return {
      rows: createRows(INITIAL_ROW_COUNT, INITIAL_COLUMN_COUNT),
      iconOrder: icons,
      rowCount: INITIAL_ROW_COUNT,
      columnCount: INITIAL_COLUMN_COUNT,
      fieldWidth: 960,
      fieldHeight: 960,
      isReady: false,
      resizeObserver: null,
      resizeFrame: null,
      readyFrame: null,
      visibilityObserver: null,
      motionQuery: null,
      isInView: false,
      highlightTimer: null,
      highlightedIcon: null,
    };
  },
  computed: {
    fieldStyle() {
      return {
        "--field-width": `${this.fieldWidth}px`,
        "--field-height": `${this.fieldHeight}px`,
        "--icon-row-count": this.rowCount,
        "--icon-column-count": this.columnCount,
      };
    },
  },
  async mounted() {
    this.iconOrder = shuffle(icons);
    this.rows = createRows(this.rowCount, this.columnCount, this.iconOrder);
    this.updateLayout();

    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(this.queueLayoutUpdate);
      this.resizeObserver.observe(this.$refs.iconBackground);
    } else {
      window.addEventListener("resize", this.queueLayoutUpdate, { passive: true });
    }

    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.motionQuery.addEventListener('change', this.queueHighlight);
    document.addEventListener('visibilitychange', this.queueHighlight);
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.isInView = entry.isIntersecting;
      this.queueHighlight();
    });
    this.visibilityObserver.observe(this.$refs.iconBackground);

    await this.$nextTick();

    try {
      if (document.fonts?.load) {
        await Promise.all([
          document.fonts.load('900 1em "Font Awesome 7 Free"'),
          document.fonts.load('400 1em "Font Awesome 7 Brands"'),
        ]);
      }
    } catch {
      // Reveal the decorative background even if a browser cannot load a font.
    }

    if (!this.$refs.iconBackground) return;
    this.readyFrame = requestAnimationFrame(() => {
      this.readyFrame = null;
      this.isReady = true;
      this.queueHighlight();
    });
  },
  beforeUnmount() {
    this.clearHighlight();
    this.visibilityObserver?.disconnect();
    this.motionQuery?.removeEventListener('change', this.queueHighlight);
    document.removeEventListener('visibilitychange', this.queueHighlight);
    if (this.readyFrame) cancelAnimationFrame(this.readyFrame);
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.queueLayoutUpdate);

    if (this.resizeFrame) {
      cancelAnimationFrame(this.resizeFrame);
    }
  },
  methods: {
    clearHighlight() {
      window.clearTimeout(this.highlightTimer);
      this.highlightTimer = null;
      this.highlightedIcon?.classList.remove('is-highlighted');
      this.highlightedIcon = null;
    },
    onIconTap(event) {
      const icon = event.target.closest('i');
      if (icon) this.highlight(icon);
    },
    highlight(icon) {
      this.clearHighlight();
      this.highlightedIcon = icon;
      icon.classList.add('is-highlighted');
      this.highlightTimer = window.setTimeout(this.queueHighlight, 1400);
    },
    queueHighlight() {
      this.clearHighlight();
      if (!this.$refs.iconBackground || !this.isReady || !this.isInView || document.hidden || this.motionQuery.matches) return;

      this.highlightTimer = window.setTimeout(() => {
        const section = this.$refs.iconBackground;
        const bounds = section.getBoundingClientRect();
        const visibleIcons = [...section.querySelectorAll('i')].filter(icon => {
          const rect = icon.getBoundingClientRect();
          const x = rect.left + rect.width / 2;
          const y = rect.top + rect.height / 2;
          return x > Math.max(0, bounds.left) && x < Math.min(window.innerWidth, bounds.right)
            && y > Math.max(0, bounds.top) && y < Math.min(window.innerHeight, bounds.bottom);
        });
        if (visibleIcons.length) this.highlight(visibleIcons[Math.floor(Math.random() * visibleIcons.length)]);
        else this.queueHighlight();
      }, 4000 + Math.random() * 4000);
    },
    queueLayoutUpdate() {
      if (this.resizeFrame) {
        cancelAnimationFrame(this.resizeFrame);
      }

      this.resizeFrame = requestAnimationFrame(() => {
        this.updateLayout();
        this.resizeFrame = null;
      });
    },
    updateLayout() {
      const element = this.$refs.iconBackground;

      if (!element) {
        return;
      }

      const { width, height } = element.getBoundingClientRect();

      if (!width || !height) {
        return;
      }

      // A rotated field needs both viewport axes included to cover every corner.
      const cosine = Math.cos(ROTATION_RADIANS);
      const sine = Math.sin(ROTATION_RADIANS);
      const cellSize = Math.min(88, Math.max(64, width * 0.04 + 20));
      const fieldWidth = Math.ceil(width * cosine + height * sine + cellSize * 2);
      const fieldHeight = Math.ceil(width * sine + height * cosine + cellSize * 2);
      const columnCount = Math.max(8, Math.ceil(fieldWidth / cellSize) + 1);
      const rowCount = Math.max(8, Math.ceil(fieldHeight / (cellSize * 1.15)) + 1);

      this.fieldWidth = fieldWidth;
      this.fieldHeight = fieldHeight;

      if (rowCount !== this.rowCount || columnCount !== this.columnCount) {
        this.rowCount = rowCount;
        this.columnCount = columnCount;
        this.rows = createRows(rowCount, columnCount, this.iconOrder);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
section {
  position: absolute;
  inset: 0;
  z-index: 99;
  overflow: hidden;
  visibility: hidden;

  &.is-ready {
    visibility: visible;
  }
}

.icon-field {
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--field-width);
  height: var(--field-height);
  display: grid;
  grid-template-rows: repeat(var(--icon-row-count), minmax(0, 1fr));
  transform: translate(-50%, -50%) rotate(-30deg);
}

.row {
  display: grid;
  grid-template-columns: repeat(var(--icon-column-count), minmax(0, 1fr));
  align-items: center;

  i {
    min-width: 0;
    color: var(--color-hero-glyph);
    font-size: clamp(2.75rem, 4vw, 4rem);
    line-height: 1;
    text-align: center;
    opacity: 0.5;
    transition: color 1s, text-shadow 1s;
    user-select: none;
    cursor: default;

    &.yr-logo {
      inline-size: 1.15em;
      block-size: 1em;
      margin-inline: auto;
      background-color: currentColor;
      -webkit-mask: url("/images/yr-logo-transparent.svg") center / contain no-repeat;
      mask: url("/images/yr-logo-transparent.svg") center / contain no-repeat;
      forced-color-adjust: none;
    }

    &.is-highlighted {
      color: var(--green-1);
      text-shadow: 0 0 120px var(--green-1);
      transition-duration: 0s;
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        color: var(--green-1);
        text-shadow: 0 0 120px var(--green-1);
        transition-duration: 0s;
      }
    }
  }
}
</style>
