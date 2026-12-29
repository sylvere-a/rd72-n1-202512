<template>
	<div>
		<h1 class="font-kalam font-bold uppercase text-[3rem] leading-none w-fit mx-auto mb-2 text-center text-black highlight before:bg-white">{{ day.name }}</h1>
		<Game
			v-for="game in day.games"
			:game="game"
			mode="program"
		></Game>
	</div>
</template>

<script setup lang="ts">
import type { DayData } from '../../types';
import Game from './Game.vue'

defineProps<{ day: DayData }>()
</script>

<style scoped></style>
