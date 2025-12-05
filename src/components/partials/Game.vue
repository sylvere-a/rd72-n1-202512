<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GameData } from '../../types'
import Time from './Time.vue';
import Team from './Team.vue';
import Score from './Score.vue';

const props = defineProps<{ game: GameData, mode: 'program' | 'overlay' }>()

const is_active = ref<boolean>(false)

const game_is_done = computed<boolean>(() => props.game.status == 'done')
const has_score = computed<boolean>(() => props.game.score_a > -1 && props.game.score_b > -1)
const team_a_won = computed<boolean>(() => game_is_done.value && props.game.score_a > props.game.score_b)
const team_b_won = computed<boolean>(() => game_is_done.value && props.game.score_a < props.game.score_b)

const activate = () => {
	is_active.value = !is_active.value
}
</script>

<template>
	<div
		@click="activate"
		class="flex flex-row gap-4 items-center w-full py-2 text-4xl cursor-pointer"
	>
		<Time
			v-if="mode == 'program'"
			:game="game"
			:is_active="is_active"
		></Time>
		<div
			class="grow relative flex flex-row"
			:class="{ 'animate-pulse': is_active }"
		>
			<div class="w-1/2 flex flex-row gap-4 items-center justify-end pr-8">
				<Team
					:team="game.team_a"
					:win="team_a_won"
					:right="true"
				></Team>
				<Score
					v-if="has_score && mode == 'program'"
					:score="game.score_a"
					:win="team_a_won"
				></Score>
			</div>
			<div class="absolute top-1/2 left-1/2 -translate-1/2 uppercase font-semibold text-[0.8em] text-pink-300">vs</div>
			<div class="w-1/2 flex flex-row gap-4 items-center pl-8">
				<Score
					v-if="has_score && mode == 'program'"
					:score="game.score_b"
					:win="team_b_won"
				></Score>
				<Team
					:team="game.team_b"
					:win="team_b_won"
				></Team>
			</div>
		</div>
	</div>
</template>

<style scoped></style>
