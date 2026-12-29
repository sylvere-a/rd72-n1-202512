<template>
	<div class="flex flex-col items-center gap-1 w-full py-2" :class="[mode == 'overlay' ? 'text-2xl' : 'text-[1.75rem]', { 'animate-flash': is_active }]">
		<Time v-if="mode == 'program'" :game="game"></Time>
		<div class="relative grid grid-cols-2">
			<div class="flex flex-row gap-3 items-center justify-end" :class="mode == 'overlay' ? 'pr-13' : 'pr-10'">
				<Team :team="game.team_a" :right="true"></Team>
				<Score v-if="has_score && mode == 'program'" :score="game.score_a" :win="team_a_won" :is_active="is_active"></Score>
			</div>
			<ShoutBubble class="absolute top-1/2 left-1/2 -translate-1/2" :class="mode == 'overlay' ? 'h-21 w-22.5 text-3xl' : 'h-15 w-16 text-2xl'">
				<span class="block font-bangers text-black -rotate-6">VS</span>
			</ShoutBubble>
			<div class="flex flex-row gap-3 items-center" :class="mode == 'overlay' ? 'pl-13' : 'pl-10'">
				<Score v-if="has_score && mode == 'program'" :score="game.score_b" :win="team_b_won" :is_active="is_active"></Score>
				<Team :team="game.team_b"></Team>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GameData } from '../../types'
import Time from './Time.vue';
import Team from './Team.vue';
import Score from './Score.vue';
import ShoutBubble from './ShoutBubble.vue';

const props = defineProps<{ game: GameData, mode: 'program' | 'overlay' }>()

const is_active = computed<boolean>(() => props.mode == 'program' && props.game.status == 'active')

const game_is_done = computed<boolean>(() => props.game.status == 'done')
const has_score = computed<boolean>(() => props.game.status != 'pending' && props.game.score_a > -1 && props.game.score_b > -1)
const team_a_won = computed<boolean>(() => game_is_done.value && has_score.value && props.game.score_a > props.game.score_b)
const team_b_won = computed<boolean>(() => game_is_done.value && has_score.value && props.game.score_a < props.game.score_b)
</script>

<style scoped></style>
