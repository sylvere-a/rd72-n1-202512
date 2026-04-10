<template>
    <div class="flex flex-col items-center font-bold text-yellow uppercase"
        :class="{ 'opacity-0': intermissionLabel == '' }">
        <p class="text-4xl leading-2">{{ intermissionLabel }}</p>
        <p class="text-8xl leading-none tabular-nums text-white">{{ timeToDerby }}</p>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useScoreboardStore } from '../../stores/scoreboard'
import { useFormattedDurationClock } from '../../composables/useFormattedDurationClock'

const scoreboardStore = useScoreboardStore()
const { gameState, intermissionLabel } = storeToRefs(scoreboardStore)

const timeToDerby = useFormattedDurationClock(() => gameState.value.intermissionTime, '')
</script>