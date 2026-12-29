<template>
	<div class="aboutMe-container" id="homeAboutMe" :dir="changeDirection(activeLang)">
		<h2 class="aboutMe-title">
			{{ $t("homePageAboutMe") }}
		</h2>
		<div class="aboutMe-profile">
			<div class="aboutMe-avatar">
				<AppImage src="/images/yousef-roshandel.webp" :alt="$t('profileImageAlt')" width="1024" height="1024"
					sizes="170px" :widths="[170, 340, 510]" loading="lazy" decoding="async" />
				<div class="square"></div>
			</div>
			<AboutMeInfo class="aboutMeInfo" />
		</div>
		<p class="aboutMe-text">
			{{ $t("homePageAboutMeText") }}
		</p>
		<SocialNetwork class="socialNetwork" />
		<TitleBackground class="titleBackground titleBackground--mobile-vertical" title="about me" />
	</div>
</template>

<script>
import AboutMeInfo from "./AboutMeInfo.vue";
import SocialNetwork from "../../widgets/SocialNetwork.vue";
import TitleBackground from "../../backgrounds/TitleBackground.vue";

export default {
	name: "AboutMe",
	components: {
		AboutMeInfo,
		SocialNetwork,
		TitleBackground,
	},
	setup() {
		const { changeDirection } = useDirection()
		const i18n = useI18n()
		return {
			changeDirection,
			activeLang: computed(() => i18n.locale.value),
		}
	},
	data() {
		return {
		};
	},

	mounted() {
		if (import.meta.client && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			this.animationContext = this.$gsap.context(() => {
				this.$gsap.from(".aboutMe-avatar", {
					opacity: 0,
					y: 100,
					duration: 1,
					ease: "power3.out",
					scrollTrigger: {
						trigger: this.$el,
						start: "top bottom",
						scrub: 1,
						toggleActions: "play none none pause",
					},
				});

				this.$gsap.from(".square", {
					opacity: 0,
					scale: 0.5,
					duration: 1,
					ease: "power3.out",
					scrollTrigger: {
						trigger: this.$el,
						start: "top bottom",
						scrub: 1,
						toggleActions: "play none none pause",
					},
				});

				this.$gsap.from(".aboutMe-title", {
					duration: 2.5,
					ease: "slow(0.7,0.7,false)",
					y: -10,
					scrollTrigger: {
						trigger: this.$el,
						scrub: 1,
						toggleActions: "play none none pause",
					},
				});

				this.$gsap.from(".aboutMeInfo", {
					duration: 2.5,
					ease: "slow(0.7,0.7,false)",
					x: -50,
					scrollTrigger: {
						trigger: this.$el,
						start: "top center",
						scrub: 1,
						toggleActions: "play none none pause",
					},
				});

				this.$gsap.from(".socialNetwork", {
					duration: 1,
					ease: "power3.out",
					opacity: 0,
					scrollTrigger: {
						trigger: this.$el,
						start: "top 80%",
						end: "top center",
						scrub: 1,
					},
				});

				this.$gsap.from(".titleBackground", {
					duration: 2.5,
					ease: "slow(0.7,0.7,false)",
					scale: 1.5,
					scrollTrigger: {
						trigger: this.$el,
						start: "center center",
						scrub: 1,
						toggleActions: "play none none pause",
					},
				});
			}, this.$el);
		}
	},
	beforeUnmount() {
		this.animationContext?.revert();
	},
};
</script>

<style lang="scss" scoped>
.aboutMe-container {
	position: relative;
	display: flex;
	flex-direction: column;
	text-align: start;
	z-index: 1;

	.aboutMe-title {
		font-size: 2.125rem;
		font-weight: bold;
	}

	.aboutMe-profile {
		display: contents;
	}

	.aboutMe-avatar {
		position: relative;
		margin-top: 40px;

		.square {
			position: absolute;
			z-index: -1;
			width: 170px;
			height: 170px;
			top: 15px;
			inset-inline-start: 15px;
			border: 2px solid var(--green-1);
			border-radius: 5px;
		}

		img {
			border-radius: 5px;
			height: 170px;
			width: 170px;
			box-shadow: rgba(0, 0, 0, 0.9) 0px 25px 20px -20px;
		}
	}

	.aboutMe-text {
		margin-top: 40px;
		font-size: 1.063rem;
		line-height: 28px;
		overflow-wrap: anywhere;
	}

	.aboutMeInfo {
		order: 1;
		inline-size: fit-content;
		max-inline-size: 100%;
		margin-top: 40px;
	}

	.socialNetwork {
		order: 2;
		margin-block-start: 3rem;

		:deep(.items) {
			flex-wrap: wrap;
			gap: 0.75rem 1.25rem;
			height: auto;

			a {
				display: flex;
				margin: 0;
			}
		}
	}

	&[dir='rtl'] .socialNetwork :deep(.items) {
		justify-content: flex-end;
	}

	.titleBackground {
		inset-inline-end: 0;
		top: 40px;
		transform-origin: top left;
	}

	&[dir='ltr'] {
		.aboutMeInfo {
			transform: none !important;
		}

		.titleBackground {
			transform-origin: top right;
		}
	}
}

@include mediaQueryMin("md") {
	.aboutMe-container {
		display: grid;
		grid-template-columns: clamp(170px, 24%, 260px) minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		grid-template-areas:
			"profile title"
			"profile bio"
			"profile socials";
		gap: 1.25rem clamp(2rem, 4vw, 3.125rem);
		align-items: start;
		padding-block-start: 40px;

		.aboutMe-title {
			grid-area: title;
		}

		.aboutMe-profile {
			display: block;
			grid-area: profile;
		}

		.aboutMe-text {
			grid-area: bio;
		}

		.socialNetwork {
			grid-area: socials;
			justify-self: start;
			max-inline-size: 100%;
			margin-block-start: 1.25rem;
		}

		.aboutMe-avatar,
		.aboutMe-text {
			margin-top: 0;
		}
	}
}
</style>
