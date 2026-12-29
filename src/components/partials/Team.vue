<template>
	<p
		class="flex flex-col leading-none"
		:class="right ? 'items-end' : 'items-start'"
	>
		<span
			class="highlight before:bg-yellow text-[1.25em] font-bangers text-black whitespace-nowrap"
			:class="{ 'before:animate-flash': is_active }"
		>{{
			teamData?.name }}</span>
		<span
			class="highlight before:bg-pink text-[0.9em] font-kalam font-bold uppercase text-black whitespace-nowrap"
			:class="{ 'before:animate-flash': is_active }"
		>{{
			teamData?.city }}</span>
	</p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { appDataStore } from '../../stores/appData';

const props = defineProps<{ team: number, right?: boolean, is_active: boolean }>()

const teamData = computed(() => appDataStore.data?.teams[props.team])
</script>

<style scoped></style>
