<template>
	<div class="w-full h-full p-8 flex flex-col justify-end">
		<div class="w-full grid grid-cols-4 items-center">
			<!-- The click is only for testing the burst animation -->
			<EventLogo
				ref="logo"
				class="col-span-1 h-36 w-auto"
				@click="logo?.burst()"
			/>
			<div class="flex justify-center items-center col-span-2">
				<Game
					v-if="activeGame"
					:game="activeGame"
					mode="overlay"
					class="py-3"
				></Game>
				<Intermission v-else />
			</div>
			<div class="flex justify-end col-span-1">
				<img
					src="/logo_rd72.png"
					alt="Logo RD72"
					class="h-30 w-auto"
				>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import { appDataStore } from '../stores/appData'
import { useScoreboardStore } from '../stores/scoreboard'
import EventLogo from './partials/EventLogo.vue'
import Game from './partials/Game.vue'
import Intermission from './partials/Intermission.vue'

const logo = useTemplateRef('logo')
const scoreboardStore = useScoreboardStore()

// Bursts once when a jam starts and three times when it ends, but not when CRG first tells whether one is running
watch(() => scoreboardStore.gameState.inJam, (inJam, wasInJam) => {
	if (inJam !== null && wasInJam !== null) logo.value?.burst(inJam ? 1 : 3)
})

const activeGame = computed(() =>
	appDataStore.data?.days.flatMap((day) => day.games).find((game) => game.status === 'active')
)
</script>