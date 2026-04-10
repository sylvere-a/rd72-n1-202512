<script setup lang="ts">
import type { GameData } from '../../types';


defineProps<{ game: GameData, is_active: boolean }>()
</script>

<template>
	<div class="relative text-yellow -mb-4">
		<div v-if="is_active"
			class="absolute top-1/2 left-1/2 border-yellow border-4 w-12 h-12 rounded-full scale-x-125 -translate-1/2 -rotate-12 ml-0.25">
		</div>
		<p class="relative font-semibold text-[1.35em]">
			{{ game.time }}<span class="font-light uppercase text-[0.7em]">h</span>
		</p>
		<div v-if="game.status == 'done'"
			class="absolute bottom-1/2 left-0 bg-white w-full h-1.5 -rotate-12 translate-y-1/2"></div>
	</div>
</template>

<style scoped></style>
