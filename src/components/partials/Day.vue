<template>
	<div class="my-8 first:mt-0 last:mb-0">
		<h1 class="font-bold uppercase text-5xl mb-2 text-center text-yellow">{{ day.name }}</h1>
		<Game v-for="game in day.games" :game="game" mode="program"></Game>
	</div>
</template>

<script setup lang="ts">
import type { DayData } from '../../types';
import Game from './Game.vue'

defineProps<{ day: DayData }>()
</script>

<style scoped></style>
