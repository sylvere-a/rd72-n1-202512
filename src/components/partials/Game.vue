<template>
	<div class="flex flex-col items-center gap-1 w-full py-2 text-2xl">
		<Time v-if="mode == 'program'" :game="game"></Time>
		<div class="relative grid grid-cols-2">
			<div class="flex flex-row gap-3 items-center justify-end" :class="mode == 'overlay' ? 'pr-19' : 'pr-9'">
				<Team :team="game.team_a" :right="true" :is_active="is_active"></Team>
				<Score v-if="has_score && mode == 'program'" :score="game.score_a" :win="team_a_won"></Score>
			</div>
			<ShoutBubble class="absolute top-1/2 left-1/2 -translate-1/2" :class="mode == 'overlay' ? 'h-21 text-3xl' : 'h-13 w-14 text-xl'">
				<span class="block font-bangers text-black -rotate-6">VS</span>
			</ShoutBubble>
			<div class="flex flex-row gap-3 items-center" :class="mode == 'overlay' ? 'pl-19' : 'pl-9'">
				<Score v-if="has_score && mode == 'program'" :score="game.score_b" :win="team_b_won"></Score>
				<Team :team="game.team_b" :is_active="is_active"></Team>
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
