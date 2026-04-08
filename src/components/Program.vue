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
	<div class="w-full h-full flex flex-row gap-16 items-center px-12">
		<div v-if="store.data" class="w-full flex justify-between items-start">
			<Day v-for="day in store.data.days" :day="day"></Day>
		</div>
	</div>
</template>