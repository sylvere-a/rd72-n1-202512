<script setup lang="ts">
import Day from './partials/Day.vue'
import { appDataStore } from '../stores/appData'
import Intermission from './partials/Intermission.vue'
import ContextMessage from './partials/ContextMessage.vue'
</script>

<template>
	<div class="w-full h-full flex flex-col items-center justify-end gap-8 px-16 pt-20 pb-16">
		<div v-if="appDataStore.data" class="w-full flex justify-between items-start">
			<Day v-for="(day, index) in appDataStore.data.days" :day="day"
				:class="{ 'order-1': index == 0, 'order-3': index == 1 }"></Day>
			<!-- Empty space between the two days -->
			<div class="w-64 h-128 order-2"></div>
		</div>
		<ContextMessage />
		<Intermission />
	</div>
</template>