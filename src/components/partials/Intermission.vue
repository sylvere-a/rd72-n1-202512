<template>
	<div
		class="flex flex-col items-center font-bangers leading-none whitespace-nowrap"
		:class="{ 'opacity-0': intermissionLabel == '' }"
	>
		<p class="highlight before:bg-yellow text-6xl leading-none uppercase text-black">{{ intermissionLabel }}</p>
		<!-- Bangers' digits have different widths: fixed slots keep the bar from changing size every second -->
		<p class="highlight before:bg-pink flex text-6xl leading-none text-black">
			<span
				v-for="(character, index) in timeToDerby"
				:key="index"
				class="text-center"
				:class="character == ':' ? 'w-[0.25em]' : 'w-[0.52em]'"
			>{{ character }}</span>
		</p>
	</div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useScoreboardStore } from '../../stores/scoreboard'
import { useFormattedDurationClock } from '../../composables/useFormattedDurationClock'

const scoreboardStore = useScoreboardStore()
const { gameState, intermissionLabel } = storeToRefs(scoreboardStore)

const timeToDerby = useFormattedDurationClock(() => gameState.value.intermissionTime, '')
</script>