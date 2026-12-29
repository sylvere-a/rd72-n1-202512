<template>
	<div class="highlight before:bg-purple self-stretch flex items-center text-white">
		<div v-if="win" class="absolute bottom-1 left-0 bg-yellow w-full h-2 -rotate-3 animate-bounce"></div>
		<span class="relative text-[1.75em] leading-none font-bangers tabular-nums">{{ score }}</span>
	</div>
</template>

<script setup lang="ts">
defineProps<{ score: number, win?: boolean }>()
</script>

<style scoped></style>
