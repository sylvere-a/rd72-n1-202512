<template>
	<div class="w-full h-full flex flex-col items-center gap-8 px-16 pt-8 pb-16">
		<!-- Takes the height left by the rest. The negative margin makes it overlap the row below -->
		<EventLogoVertical role="img" aria-label="Never Track Down" class="w-full flex-1 min-h-0 -mb-48" />
		<!-- The days sit against the edges. The clock's column has a fixed width, so that they don't move when it changes -->
		<div class="w-full grid grid-cols-[1fr_20rem_1fr] items-center justify-items-center">
			<Day v-if="days[0]" :day="days[0]" class="col-start-1 justify-self-start"></Day>
			<!-- The margin is the height of a day's title: the clock is centred on the games, so level with the 2nd one -->
			<Intermission class="col-start-2 row-start-1 mt-18" />
			<Day v-if="days[1]" :day="days[1]" class="col-start-3 row-start-1 justify-self-end"></Day>
		</div>
		<!-- Always as high as two lines, so that nothing moves when a sentence appears -->
		<div class="min-h-26 flex items-center">
			<ContextMessage />
		</div>
		<!-- For the background image, which OBS adds behind this page -->
		<p class="fixed bottom-0 right-0 px-3 py-1 bg-white font-kalam text-lg leading-tight text-black">
			Crédits photos&nbsp;: @stephanefarautphotographe &amp; @agrafuzz
		</p>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import EventLogoVertical from './partials/EventLogoVertical.vue'
import Day from './partials/Day.vue'
import { appDataStore } from '../stores/appData'
import Intermission from './partials/Intermission.vue'
import ContextMessage from './partials/ContextMessage.vue'

const days = computed(() => appDataStore.data?.days ?? [])
</script>