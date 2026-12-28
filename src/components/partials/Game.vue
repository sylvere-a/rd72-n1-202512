<script setup lang="ts">
import { computed } from 'vue'
import type { GameData } from '../../types'
import Time from './Time.vue';
import Team from './Team.vue';
import Score from './Score.vue';

const props = defineProps<{ game: GameData, mode: 'program' | 'overlay' }>()

const is_active = computed<boolean>(() => props.mode == 'program' && props.game.status == 'active')

const game_is_done = computed<boolean>(() => props.game.status == 'done')
const has_score = computed<boolean>(() => props.game.status != 'pending' && props.game.score_a > -1 && props.game.score_b > -1)
const team_a_won = computed<boolean>(() => game_is_done.value && has_score.value && props.game.score_a > props.game.score_b)
const team_b_won = computed<boolean>(() => game_is_done.value && has_score.value && props.game.score_a < props.game.score_b)
</script>

<template>
	<div class="flex flex-col items-center w-full py-1 text-2xl">
		<Time v-if="mode == 'program'" :game="game" :is_active="is_active"></Time>
		<div class="grow relative flex flex-row" :class="{ 'animate-pulse': is_active }">
			<div class="w-1/2 flex flex-row gap-2 items-center justify-end pr-4" :class="{ 'pr-6': !has_score }">
				<Team :team="game.team_a" :win="team_a_won" :right="true" :mode="mode" :is_active="is_active"></Team>
				<Score v-if="has_score && mode == 'program'" :score="game.score_a" :win="team_a_won"></Score>
			</div>
			<div class="absolute top-1/2 left-1/2 -translate-1/2 uppercase font-semibold text-[0.8em] text-aqua"
				:class="{ 'text-black/50': mode == 'overlay' }">vs
			</div>
			<div class="w-1/2 flex flex-row gap-2 items-center pl-4" :class="{ 'pl-6': !has_score }">
				<Score v-if="has_score && mode == 'program'" :score="game.score_b" :win="team_b_won"></Score>
				<Team :team="game.team_b" :win="team_b_won" :mode="mode" :is_active="is_active"></Team>
			</div>
		</div>
	</div>
</template>

<style scoped></style>
