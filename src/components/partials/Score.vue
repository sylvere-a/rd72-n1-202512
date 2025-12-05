<script setup lang="ts">
defineProps<{ score: number, win?: boolean }>()
</script>

<template>
	<div class="relative">
		<div
			v-if="win"
			class="absolute bottom-1 left-0 bg-pink-500/85 w-full h-2 -rotate-3 animate-bounce"
		></div>
		<span class="relative text-[1.75em] font-bold">{{ score }}</span>
	</div>
</template>

<style scoped></style>
