<script setup lang="ts">
import type { GameData } from '../../types';


defineProps<{ game: GameData, is_active: boolean }>()
</script>

<template>
	<div class="relative">
		<div
			v-if="is_active"
			class="absolute top-1/2 left-1/2 border-pink-500/85 border-5 w-16 h-16 rounded-full scale-x-125 -translate-1/2 -rotate-12 ml-1"
		></div>
		<p class="relative font-semibold">
			{{ game.time }}<span class="font-light uppercase text-[0.6em]">h</span>
		</p>
		<div
			v-if="game.status == 'done'"
			class="absolute bottom-1/2 left-0 bg-pink-500/85 w-full h-2 -rotate-12 translate-y-1/2"
		></div>
	</div>
</template>

<style scoped></style>
