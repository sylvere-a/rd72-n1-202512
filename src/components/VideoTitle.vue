<template>
    <div class="w-full h-full flex flex-col items-center justify-center gap-6 cursor-pointer select-none"
        @click="nextGame">
        <div class="text-7xl mb-8">
            <p class="text-yellow text-center uppercase leading-12">Championnat de France F+</p>
            <p class="capitalize text-yellow text-center uppercase text-[1.31em]">Nationale 3 - Zone 6</p>
        </div>
        <div class="w-full flex flex-row items-center justify-center gap-8 text-center text-6xl">
            <div class="flex flex-col w-1/3 items-end">
                <p class="text-white whitespace-nowrap leading-16">{{ teamA?.name ?? '—' }}</p>
                <p class="font-extralight uppercase text-aqua whitespace-nowrap text-[0.7em]">{{ teamA?.city ?? '' }}
                </p>
            </div>
            <p class="text-yellow font-semibold uppercase self-center text-[0.65em]">vs</p>
            <div class="flex flex-col w-1/3 items-start">
                <p class="text-white whitespace-nowrap leading-16">{{ teamB?.name ?? '—' }}</p>
                <p class="font-extralight uppercase text-aqua whitespace-nowrap text-[0.7em]">{{ teamB?.city ?? '' }}
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { appDataStore, loadAppData } from '../stores/appData'
import type { GameData } from '../types'

const gameIndex = ref(0)

const allGames = computed(() => appDataStore.data?.days.flatMap((d) => d.games) ?? [])

const currentGame = computed<GameData | null>(() => {
    const games = allGames.value
    if (games.length === 0) return null
    return games[gameIndex.value % games.length]!
})

const teamA = computed(() => {
    const g = currentGame.value
    const teams = appDataStore.data?.teams
    if (!g || !teams) return null
    return teams[g.team_a]
})

const teamB = computed(() => {
    const g = currentGame.value
    const teams = appDataStore.data?.teams
    if (!g || !teams) return null
    return teams[g.team_b]
})

function nextGame() {
    const games = allGames.value
    if (games.length === 0) return
    gameIndex.value = (gameIndex.value + 1) % games.length
}

onMounted(() => {
    loadAppData()
})
</script>
