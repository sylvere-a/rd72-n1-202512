<script setup lang="ts">
import { onMounted } from 'vue'
import Day from './partials/Day.vue'
import { store } from '../store'

const refreshData = async () => {
	store.data = await fetch(`games.json`).then((value) => value.json())
}

onMounted(() => {
	refreshData()
})
</script>

<template>
	<div class="w-full h-full flex flex-row gap-16 items-center px-12 bg-black/60">
		<div class="w-[33%]">
			<img
				src="/affiche.jpg"
				alt="Affiche N1"
				class="w-full h-full object-contain chroma"
				@click="refreshData"
			>
		</div>
		<div
			v-if="store.data"
			class="grow"
		>
			<Day
				v-for="day in store.data.days"
				:day="day"
			></Day>
		</div>
	</div>
</template>