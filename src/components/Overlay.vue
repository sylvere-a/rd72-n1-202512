<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { appDataStore, loadAppData } from '../stores/appData'
import Game from './partials/Game.vue'
import Intermission from './partials/Intermission.vue'
import OverlayTop from './partials/OverlayTop.vue'

const activeGame = computed(() =>
	appDataStore.data?.days.flatMap((day) => day.games).find((game) => game.status === 'active')
)

onMounted(() => {
	loadAppData()
})
</script>

<template>
	<div class="w-full h-full p-8 flex flex-col justify-between">
		<OverlayTop />
		<div class="w-full grid grid-cols-4 items-end" @click="loadAppData">
			<div class="flex flex-col uppercase text-4xl text-yellow font-bold leading-[0.75em] col-span-1 w-content">
				<span>Roller Derby</span>
				<span class="font-light text-[0.68em]">Nationale 3 - Zone 6</span>
			</div>
			<div class="flex justify-center items-center col-span-2">
				<Game v-if="activeGame" :game="activeGame" mode="overlay" class="bg-yellow py-3 rounded-sm"></Game>
				<Intermission v-else />
			</div>
			<div class="flex justify-end col-span-1">
				<img src="/logo_rd72.png" alt="Logo RD72" class="w-28 aspect-square object-contain -mr-3 -mb-3">
			</div>
		</div>
	</div>
</template>