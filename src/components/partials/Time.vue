<template>
	<div
		class="highlight"
		:class="game.status == 'active' ? 'before:bg-white text-black' : 'before:bg-black text-white'"
	>
		<p class="font-bangers leading-none whitespace-nowrap">
			{{ game.status == 'active' ? 'En cours' : game.time }}
		</p>
		<div v-if="game.status == 'done'"
			class="absolute bottom-1/2 left-0 bg-purple w-full h-1.5 -rotate-12 translate-y-1/2"></div>
	</div>
</template>

<script setup lang="ts">
import type { GameData } from '../../types';


defineProps<{ game: GameData }>()
</script>

<style scoped></style>
