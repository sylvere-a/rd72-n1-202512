<script setup lang="ts">
import { onMounted } from 'vue'
import Day from './partials/Day.vue'
import { appDataStore, loadAppData } from '../stores/appData'
import Intermission from './partials/Intermission.vue'
import ContextMessage from './partials/ContextMessage.vue'

onMounted(() => {
	loadAppData()
})
</script>

<template>
	<div class="w-full h-full flex flex-col items-center justify-end gap-8 px-16 pt-20 pb-16">
		<div v-if="appDataStore.data" class="w-full flex justify-between items-start">
			<Day v-for="(day, index) in appDataStore.data.days" :day="day"
				:class="{ 'order-1': index == 0, 'order-3': index == 1 }"></Day>
			<div class="bg-yellow w-64 h-128 rounded-full order-2 opacity-0 cursor-pointer" @click="loadAppData"></div>
		</div>
		<ContextMessage />
		<Intermission />
	</div>
</template>