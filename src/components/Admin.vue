<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { ArrowDownTrayIcon, ArrowsRightLeftIcon, Cog6ToothIcon, XMarkIcon } from '@heroicons/vue/24/solid'
import { appDataStore, saveGame, saveState, type GameUpdate } from '../stores/appData'
import { useScoreboardStore } from '../stores/scoreboard'
import type { GameData } from '../types'
import { vSelectOnFocus } from '../directives/selectOnFocus'
import ScoreInput from './partials/ScoreInput.vue'

const statuses: Array<{ value: GameData['status'], label: string }> = [
	{ value: 'pending', label: 'Pending' },
	{ value: 'active', label: 'Active' },
	{ value: 'done', label: 'Finished' },
]

// 'settings' or the index of a day, remembered on each device
const savedTab = useLocalStorage('admin-tab', '0')
const activeTab = computed(() => {
	const days = appDataStore.data?.days
	const exists = savedTab.value === 'settings' || !days || days[Number(savedTab.value)]
	return exists ? savedTab.value : '0'
})

const saveError = ref('')
// Local draft, so that live updates don't overwrite what is being typed
const custom = ref(appDataStore.state.custom)
const editingCustom = ref(false)
watch(() => appDataStore.state.custom, (text) => { if (!editingCustom.value) custom.value = text })

function saveCustom() {
	editingCustom.value = false
	run(saveState({ custom: custom.value }))
}

// Changing the fields' key recreates them, which also drops any text left in them
const fieldsKey = ref(0)

async function replaceScores(day: number, game: number, update: GameUpdate) {
	await saveGame(day, game, update)
	fieldsKey.value++
}

const teamName = (index: number) => appDataStore.data?.teams[index]?.name ?? '?'

const { gameState: crg, hasScores: crgHasScores } = storeToRefs(useScoreboardStore())

// Games whose teams are in the opposite order in CRG, remembered on each device
const swapped = useLocalStorage('admin-swapped-games', new Set<string>())

function toggleSwap(key: string) {
	if (!swapped.value.delete(key)) swapped.value.add(key)
}

function crgScores(key: string) {
	const { team1Score, team2Score } = crg.value
	return swapped.value.has(key)
		? { score_a: team2Score, score_b: team1Score }
		: { score_a: team1Score, score_b: team2Score }
}

async function run(action: Promise<void>) {
	try {
		await action
		saveError.value = ''
	} catch (error) {
		saveError.value = error instanceof Error ? error.message : 'Unknown error'
	}
}
</script>

<template>
	<div class="mx-auto max-w-4xl p-4 font-[system-ui] text-white">
		<div class="sticky top-0 z-10 -mx-4 mb-4 bg-black px-4 py-2">
			<div role="tablist" class="flex gap-2">
				<button v-for="(day, index) in appDataStore.data?.days" :key="index" type="button" role="tab"
					:aria-selected="activeTab === String(index)"
					class="h-12 min-w-0 grow basis-0 cursor-pointer truncate rounded border border-zinc-600 px-2 font-semibold"
					:class="{ 'bg-white text-black': activeTab === String(index) }" @click="savedTab = String(index)">{{ day.name }}</button>
				<button type="button" role="tab" title="Settings" aria-label="Settings"
					:aria-selected="activeTab === 'settings'"
					class="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded border border-zinc-600"
					:class="{ 'bg-white text-black': activeTab === 'settings' }" @click="savedTab = 'settings'">
					<Cog6ToothIcon class="size-6" />
				</button>
			</div>
			<div v-if="saveError || appDataStore.error" role="alert" class="mt-2 rounded bg-red-700 p-3 font-semibold">
				<p v-if="saveError">Not saved: {{ saveError }}</p>
				<p v-if="appDataStore.error">{{ appDataStore.error }}</p>
			</div>
		</div>

		<section v-for="(day, dayIndex) in appDataStore.data?.days" v-show="activeTab === String(dayIndex)" :key="dayIndex">
			<div v-for="(game, gameIndex) in day.games" :key="gameIndex"
				class="mb-3 rounded border border-zinc-700 p-3" :class="{ 'border-yellow': game.status === 'active' }">
				<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
					<span class="text-lg tabular-nums">{{ game.time }}</span>
					<div class="flex gap-1">
						<button v-for="status in statuses" :key="status.value" type="button"
							:aria-pressed="game.status === status.value"
							class="cursor-pointer rounded border border-zinc-600 px-3 py-2"
							:class="{ 'bg-yellow text-black': game.status === status.value }"
							@click="run(saveGame(dayIndex, gameIndex, { status: status.value }))">{{ status.label }}</button>
					</div>
				</div>
				<div class="grid grid-cols-[1fr_auto_1fr] items-center justify-items-center gap-x-3 gap-y-2 text-center">
					<span>{{ teamName(game.team_a) }}</span>
					<span class="col-start-3">{{ teamName(game.team_b) }}</span>

					<template v-if="game.status === 'active'">
						<span class="text-zinc-400 tabular-nums" title="CRG score">
							{{ crgHasScores ? crgScores(`${dayIndex}-${gameIndex}`).score_a : '–' }}</span>
						<div class="flex gap-2">
							<button type="button" title="Swap CRG scores" aria-label="Swap CRG scores"
								class="flex size-12 cursor-pointer items-center justify-center rounded border border-zinc-600 text-zinc-400"
								@click="toggleSwap(`${dayIndex}-${gameIndex}`)">
								<ArrowsRightLeftIcon class="size-6" />
							</button>
							<button type="button" title="Apply CRG scores" aria-label="Apply CRG scores" :disabled="!crgHasScores"
								class="flex size-12 cursor-pointer items-center justify-center rounded border border-zinc-600 text-zinc-400 disabled:cursor-not-allowed disabled:opacity-40"
								@click="run(replaceScores(dayIndex, gameIndex, crgScores(`${dayIndex}-${gameIndex}`)))">
								<ArrowDownTrayIcon class="size-6" />
							</button>
						</div>
						<span class="text-zinc-400 tabular-nums" title="CRG score">
							{{ crgHasScores ? crgScores(`${dayIndex}-${gameIndex}`).score_b : '–' }}</span>
					</template>

					<ScoreInput :key="`a${fieldsKey}`" :score="game.score_a" :label="`Score ${teamName(game.team_a)}`"
						@save="(score) => run(saveGame(dayIndex, gameIndex, { score_a: score }))" />
					<ScoreInput :key="`b${fieldsKey}`" :score="game.score_b" :label="`Score ${teamName(game.team_b)}`"
						class="col-start-3"
						@save="(score) => run(saveGame(dayIndex, gameIndex, { score_b: score }))" />
					<!-- Last in the DOM so that Tab goes straight from one score to the other -->
					<button type="button" title="Clear scores"
						:aria-label="`Clear scores ${teamName(game.team_a)} - ${teamName(game.team_b)}`"
						class="col-start-2 flex size-12 cursor-pointer items-center justify-center rounded border border-zinc-600 text-zinc-400"
						:class="game.status === 'active' ? 'row-start-3' : 'row-start-2'"
						@click="run(replaceScores(dayIndex, gameIndex, { score_a: -1, score_b: -1 }))">
						<XMarkIcon class="size-6" />
					</button>
				</div>
			</div>
		</section>

		<div v-show="activeTab === 'settings'">
			<section>
				<h1 class="mb-3 text-2xl font-bold">Context sentence</h1>
				<ul class="flex flex-col gap-2">
					<li>
						<button type="button" :aria-pressed="appDataStore.state.message === ''"
							class="w-full cursor-pointer rounded border border-zinc-600 px-3 py-2 text-left italic"
							:class="{ 'bg-yellow text-black': appDataStore.state.message === '' }"
							@click="run(saveState({ message: '' }))">No sentence</button>
					</li>
					<li v-for="(text, key) in appDataStore.messages" :key="key">
						<button type="button" :aria-pressed="appDataStore.state.message === key"
							class="w-full cursor-pointer rounded border border-zinc-600 px-3 py-2 text-left"
							:class="{ 'bg-yellow text-black': appDataStore.state.message === key }"
							@click="run(saveState({ message: key }))">{{ text }}</button>
					</li>
					<li class="flex gap-2">
						<button type="button" :aria-pressed="appDataStore.state.message === 'custom'"
							class="cursor-pointer rounded border border-zinc-600 px-3 py-2"
							:class="{ 'bg-yellow text-black': appDataStore.state.message === 'custom' }"
							@click="run(saveState({ message: 'custom', custom }))">Custom</button>
						<input v-model="custom" v-select-on-focus type="text" aria-label="Custom sentence" placeholder="Custom sentence, Enter to save"
							class="min-w-0 grow rounded border border-zinc-600 bg-zinc-900 px-3 py-2"
							@input="editingCustom = true" @change="saveCustom" @blur="editingCustom = false">
					</li>
				</ul>
			</section>
		</div>
	</div>
</template>
