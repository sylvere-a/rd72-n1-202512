<template>
	<div class="w-full flex justify-between">
		<div class="flex flex-col">
			<p>{{ gameState.team1Name }} / {{ gameState.team1Score }} / {{ gameState.team1JamScore }}</p>
			<p>{{ gameState.team2Name }} / {{ gameState.team2Score }} / {{ gameState.team2JamScore }}</p>
		</div>
		<div class="flex flex-col">
			<p>P{{ gameState.currentPeriodNumber }} {{ formattedClockTime }}</p>
			<p>J{{ gameState.currentJamNumber }} {{ formattedJamTime }}</p>
		</div>
	</div>
</template>

<script setup lang="ts">
import { useScoreboardStore } from '../../stores/scoreboard'
import { storeToRefs } from 'pinia'
import { useFormattedDurationClock } from '../../composables/useFormattedDurationClock'

const scoreboardStore = useScoreboardStore()
const { gameState } = storeToRefs(scoreboardStore)

const formattedClockTime = useFormattedDurationClock(() => gameState.value.clockMs, '')
const formattedJamTime = useFormattedDurationClock(() => gameState.value.currentJamTime, '')
</script>