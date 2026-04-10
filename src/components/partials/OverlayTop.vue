<template>
	<div class="w-full flex justify-between">
		<div class="flex flex-col">
			<OverlayTeamLine :teamName="gameState.team1Name" :teamScore="gameState.team1Score"
				:teamJamScore="gameState.team1JamScore ?? 0" />
			<OverlayTeamLine :teamName="gameState.team2Name" :teamScore="gameState.team2Score"
				:teamJamScore="gameState.team2JamScore ?? 0" />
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
import OverlayTeamLine from './OverlayTeamLine.vue'

const scoreboardStore = useScoreboardStore()
const { gameState } = storeToRefs(scoreboardStore)

const formattedClockTime = useFormattedDurationClock(() => gameState.value.clockMs, '')
const formattedJamTime = useFormattedDurationClock(() => gameState.value.currentJamTime, '')
</script>