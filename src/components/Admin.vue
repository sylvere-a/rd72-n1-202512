<template>
	<div class="min-h-full bg-obs-dock font-obs text-[13px] text-white">
		<div class="mx-auto max-w-4xl px-1.5 pb-1.5">
			<div class="sticky top-0 z-10 bg-obs-dock py-1.5">
				<div
					role="tablist"
					class="flex gap-1"
				>
					<button
						v-for="(day, index) in appDataStore.data?.days"
						:key="index"
						type="button"
						role="tab"
						:aria-selected="activeTab === String(index)"
						class="min-w-0 grow basis-0 truncate"
						:class="[button, tabColors(activeTab === String(index))]"
						@click="savedTab = String(index)"
					>{{ day.name }}</button>
					<button
						type="button"
						role="tab"
						title="Settings"
						aria-label="Settings"
						:aria-selected="activeTab === 'settings'"
						class="pointer-coarse:size-10"
						:class="[iconButton, tabColors(activeTab === 'settings')]"
						@click="savedTab = 'settings'"
					>
						<Cog6ToothIcon class="size-4" />
					</button>
				</div>
				<div
					v-if="saveError || appDataStore.error"
					role="alert"
					class="mt-1 rounded bg-red-700 px-3 py-2 font-semibold"
				>
					<p v-if="saveError">Not saved: {{ saveError }}</p>
					<p v-if="appDataStore.error">{{ appDataStore.error }}</p>
				</div>
			</div>

			<section
				v-for="(day, dayIndex) in appDataStore.data?.days"
				v-show="activeTab === String(dayIndex)"
				:key="dayIndex"
			>
				<div
					v-for="(game, gameIndex) in day.games"
					:key="gameIndex"
					data-game
					class="mb-1.5 rounded border bg-obs-window p-2 last:mb-0"
					:class="game.status === 'active' ? 'border-obs-selected' : 'border-transparent'"
				>
					<div class="mb-2 flex flex-wrap items-center justify-between gap-2">
						<span class="font-semibold tabular-nums">{{ game.time }}</span>
						<div class="flex gap-1">
							<button
								v-for="status in statuses"
								:key="status.value"
								type="button"
								:aria-pressed="game.status === status.value"
								:class="[button, colors(game.status === status.value)]"
								@click="run(saveGame(dayIndex, gameIndex, { status: status.value }))"
							>{{ status.label }}</button>
						</div>
					</div>
					<div class="flex flex-col gap-1.5">
						<div class="grid grid-cols-2 gap-1 text-center font-semibold">
							<span>{{ teamName(game.team_a) }}</span>
							<span>{{ teamName(game.team_b) }}</span>
						</div>

						<div
							v-if="game.status === 'active'"
							class="grid grid-cols-[1fr_auto_1fr] items-center gap-1 rounded border border-obs-control p-1.5"
						>
							<p
								v-for="(team, side) in crgTeams(dayIndex, gameIndex)"
								:key="side"
								title="CRG score"
								class="row-start-1 min-w-0 text-center text-obs-muted"
								:class="{ 'col-start-3': side === 1 }"
							>
								<template v-if="crgHasScores">
									<span class="block text-xs wrap-break-word">{{ team.name }}</span>
									<span class="block text-base tabular-nums">{{ team.score }}</span>
								</template>
								<template v-else>–</template>
							</p>
							<div class="col-start-2 row-start-1 flex gap-1">
								<button
									type="button"
									title="Swap CRG scores"
									aria-label="Swap CRG scores"
									:disabled="isSynced(dayIndex, gameIndex)"
									:class="[iconButton, colors(false)]"
									@click="run(saveSync(dayIndex, gameIndex, { swapped: !isSwapped(dayIndex, gameIndex) }))"
								>
									<ArrowsRightLeftIcon class="size-4" />
								</button>
								<button
									type="button"
									title="Sync with CRG"
									aria-label="Sync with CRG"
									:aria-pressed="isSynced(dayIndex, gameIndex)"
									:disabled="!crgHasScores && !isSynced(dayIndex, gameIndex)"
									:class="[iconButton, colors(isSynced(dayIndex, gameIndex))]"
									@click="run(saveSync(dayIndex, gameIndex, { sync: !isSynced(dayIndex, gameIndex) }))"
								>
									<ArrowPathIcon class="size-4" />
								</button>
							</div>
						</div>

						<div
							v-if="!isSynced(dayIndex, gameIndex)"
							class="grid grid-cols-[1fr_auto_1fr] items-center gap-1"
						>
							<ScoreInput
								:key="`a${fieldsKey}`"
								:score="game.score_a"
								:label="`Score ${teamName(game.team_a)}`"
								@save="(score) => run(saveGame(dayIndex, gameIndex, { score_a: score }))"
							/>
							<ScoreInput
								:key="`b${fieldsKey}`"
								:score="game.score_b"
								:label="`Score ${teamName(game.team_b)}`"
								class="col-start-3"
								@save="(score) => run(saveGame(dayIndex, gameIndex, { score_b: score }))"
							/>
							<!-- Last in the DOM so that Tab goes straight from one score to the other -->
							<HoldButton
								title="Hold to clear scores"
								:aria-label="`Clear scores ${teamName(game.team_a)} - ${teamName(game.team_b)} (hold)`"
								class="col-start-2 row-start-1 h-8 w-16 pointer-coarse:h-10"
								background="bg-red-900"
								fill="bg-red-700"
								text="text-white"
								:duration="800"
								@hold="run(replaceScores(dayIndex, gameIndex, { score_a: -1, score_b: -1 }))"
							>
								<XMarkIcon class="size-4" />
							</HoldButton>
						</div>
					</div>
				</div>
			</section>

			<div v-show="activeTab === 'settings'">
				<section>
					<h1 class="mb-1.5 font-bold">Phrase de contexte</h1>
					<ul class="flex flex-col gap-1">
						<li>
							<button
								type="button"
								:aria-pressed="appDataStore.state.message === ''"
								class="w-full text-left italic"
								:class="[button, colors(appDataStore.state.message === '')]"
								@click="run(saveState({ message: '' }))"
							>Aucune</button>
						</li>
						<li
							v-for="(text, key) in appDataStore.messages"
							:key="key"
						>
							<button
								type="button"
								:aria-pressed="appDataStore.state.message === key"
								class="w-full truncate text-left"
								:class="[button, colors(appDataStore.state.message === key)]"
								@click="run(saveState({ message: key }))"
							>{{ text }}</button>
						</li>
						<li class="flex gap-1">
							<button
								type="button"
								:aria-pressed="appDataStore.state.message === 'custom'"
								:class="[button, colors(appDataStore.state.message === 'custom')]"
								@click="run(saveState({ message: 'custom', custom }))"
							>Autre :</button>
							<input
								v-model="custom"
								v-select-on-focus
								type="text"
								aria-label="Custom sentence"
								placeholder="Texte libre"
								class="h-8 min-w-0 grow rounded border border-obs-control bg-obs-control px-2.5 outline-none placeholder:text-obs-muted hover:border-obs-hover focus:border-obs-selected focus:bg-obs-window pointer-coarse:h-10 pointer-coarse:text-base"
								@input="editingCustom = true"
								@change="saveCustom"
								@blur="editingCustom = false"
							>
						</li>
					</ul>
				</section>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { ArrowPathIcon, ArrowsRightLeftIcon, Cog6ToothIcon, XMarkIcon } from '@heroicons/vue/24/solid'
import { appDataStore, saveGame, saveState, saveSync, type GameUpdate } from '../stores/appData'
import { useScoreboardStore } from '../stores/scoreboard'
import type { GameData } from '../types'
import { vSelectOnFocus } from '../directives/selectOnFocus'
import HoldButton from './partials/HoldButton.vue'
import ScoreInput from './partials/ScoreInput.vue'

const statuses: Array<{ value: GameData['status'], label: string }> = [
	{ value: 'pending', label: 'Programmé' },
	{ value: 'active', label: 'Démarré' },
	{ value: 'done', label: 'Terminé' },
]

// 'settings' or the index of a day, remembered on each device
const savedTab = useLocalStorage('admin-tab', '0')
const activeTab = computed(() => {
	const days = appDataStore.data?.days
	const exists = savedTab.value === 'settings' || !days || days[Number(savedTab.value)]
	return exists ? savedTab.value : '0'
})

// OBS look: 32px controls without borders, taller on touch screens
const button = 'h-8 cursor-pointer rounded px-3 outline-obs-selected focus-visible:outline-2 pointer-coarse:h-10'
const iconButton = 'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded outline-obs-selected focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-40'
const colors = (selected: boolean) => selected ? 'bg-obs-selected' : 'bg-obs-control enabled:hover:bg-obs-hover'
const tabColors = (selected: boolean) => selected
	? 'border border-obs-tab-border bg-obs-selected'
	: 'border border-transparent hover:border-obs-tab-hover-border hover:bg-obs-control'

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

const isSwapped = (day: number, game: number) => appDataStore.state.swapped.includes(`${day}-${game}`)

const isSynced = (day: number, game: number) =>
	appDataStore.state.sync?.day === day && appDataStore.state.sync.game === game

/** What CRG has for each side, in our team order */
function crgTeams(day: number, game: number) {
	const { team1Name, team2Name, team1Score, team2Score } = crg.value
	const teams = [{ name: team1Name, score: team1Score }, { name: team2Name, score: team2Score }]
	return isSwapped(day, game) ? teams.reverse() : teams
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
