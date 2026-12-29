<template>
	<div class="relative flex flex-row items-center gap-1">
		<div
			class="relative"
			:class="{ 'order-last -scale-x-100': right }"
		>
			<SparklesIcon
				v-if="win"
				class="size-10 text-yellow animate-ping"
			></SparklesIcon>
			<SparklesIcon
				v-if="win"
				class="size-10 text-yellow absolute top-1/2 left-1/2 -translate-1/2"
			>
			</SparklesIcon>
		</div>
		<p
			class="flex flex-col leading-none"
			:class="right ? 'items-end' : 'items-start'"
		>
			<span
				class="text-[1.25em] font-bangers text-white whitespace-nowrap"
				:class="[mode == 'overlay' && `${highlight} before:bg-yellow`, { 'animate-pulse': is_active && mode == 'program' }]"
			>{{
				teamData?.name }}</span>
			<span
				class="text-[0.9em] font-kalam font-bold uppercase text-aqua whitespace-nowrap"
				:class="[mode == 'overlay' && `${highlight} before:bg-pink`, { 'animate-pulse': is_active && mode == 'program' }]"
			>{{
				teamData?.city }}</span>
		</p>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { SparklesIcon } from '@heroicons/vue/24/solid'
import { appDataStore } from '../../stores/appData';

const props = defineProps<{ team: number, win?: boolean, right?: boolean, mode: 'program' | 'overlay', is_active: boolean }>()

// A slanted bar behind the text, as long as the text
const highlight = '!text-black relative isolate px-3 py-1 before:absolute before:inset-0 before:-z-10 before:-skew-x-12'

const teamData = computed(() => appDataStore.data?.teams[props.team])
</script>

<style scoped></style>
