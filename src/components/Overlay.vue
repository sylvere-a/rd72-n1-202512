<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { store } from '../store'
import Game from './partials/Game.vue'
import type { DayData, GameData } from '../types'

const activeGame = ref<GameData>()

const refreshData = async () => {
	store.data = await fetch(`games.json`).then((value) => value.json())

	if (store.data) {
		store.data.days.forEach((day: DayData) => {
			const activeGames = day.games.filter(g => g.status == "active");

			if (activeGames.length > 0) {
				activeGame.value = activeGames[0]
			}
		});
	}
}

onMounted(() => {
	refreshData()
})
</script>

<template>
	<div class="h-full flex flex-col bg-black/60">
		<div class="grow">
		</div>
		<div class="px-8 py-4 flex flex-row items-center">
			<Game
				v-if="activeGame"
				:game="activeGame"
				mode="overlay"
			></Game>
		</div>
		<div class="absolute bottom-6 left-6 flex flex-col uppercase text-3xl font-bold">
			<span>Roller Derby</span>
			<span class="font-light">Nationale 1 - Zone 2</span>
		</div>
		<img
			src="/logo_rd72.png"
			alt="Logo RD72"
			class="absolute bottom-4 right-4 block w-28 aspect-square object-contain"
		>
	</div>
</template>