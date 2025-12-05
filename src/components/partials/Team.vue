<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { SparklesIcon } from '@heroicons/vue/24/solid'
import type { TeamData } from '../../types';
import { store } from '../../store';

const props = defineProps<{ team: number, win?: boolean, right?: boolean }>()

const team = ref<TeamData>()

onMounted(() => {
	team.value = store.data?.teams[props.team]
})
</script>

<template>
	<div class="relative flex flex-row items-center gap-1">
		<div
			class="relative"
			:class="{ 'order-last -scale-x-100': right }"
		>
			<SparklesIcon
				v-if="win"
				class="size-12 text-win animate-ping"
			></SparklesIcon>
			<SparklesIcon
				v-if="win"
				class="size-12 text-win absolute top-1/2 left-1/2 -translate-1/2"
			></SparklesIcon>
		</div>

		<p
			class="flex flex-col"
			:class="{ 'items-end': right }"
		>
			<span class="text-[1.25em] font-normal">{{ team?.name }}</span>
			<span class="text-[0.9em] font-extralight uppercase">{{ team?.city }}</span>
		</p>

	</div>
</template>

<style scoped></style>
