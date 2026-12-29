<template>
	<div
		class="highlight self-stretch flex items-center"
		:class="is_active ? 'before:bg-pink text-black' : 'before:bg-purple text-white'"
	>
		<div v-if="win" class="absolute bottom-1 left-0 bg-yellow w-full h-2 -rotate-3 animate-bounce"></div>
		<span class="relative text-[1.75em] leading-none font-bangers tabular-nums">{{ score }}</span>
	</div>
</template>

<script setup lang="ts">
defineProps<{ score: number, win?: boolean, is_active?: boolean }>()
</script>

<style scoped></style>
