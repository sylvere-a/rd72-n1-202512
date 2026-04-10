<template>
  <section class="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
    <div class="mb-6 flex items-center justify-between">
      <h2 class="text-lg font-semibold text-zinc-100">Current Game</h2>
      <span class="rounded-full px-3 py-1 text-xs font-medium" :class="{
        'bg-emerald-500/20 text-emerald-300': status === 'connected',
        'bg-amber-500/20 text-amber-300': status === 'connecting',
        'bg-rose-500/20 text-rose-300': status === 'disconnected'
      }">
        {{ status }}
      </span>
    </div>

    <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
      <div>
        <p class="text-sm text-zinc-400">Team 1</p>
        <p class="truncate text-xl font-semibold">{{ gameState.team1Name }}</p>
        <p class="mt-1 text-4xl font-bold">{{ gameState.team1Score }}</p>
      </div>

      <div class="text-zinc-500">vs</div>

      <div>
        <p class="text-sm text-zinc-400">Team 2</p>
        <p class="truncate text-xl font-semibold">{{ gameState.team2Name }}</p>
        <p class="mt-1 text-4xl font-bold">{{ gameState.team2Score }}</p>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div class="rounded-lg bg-zinc-800/70 p-3 text-center">
        <p class="text-xs uppercase tracking-wide text-zinc-400">Intermission</p>
        <p class="text-2xl font-semibold tabular-nums">{{ formattedIntermissionClock }}</p>
      </div>
    </div>
    <div class="mt-6 grid grid-cols-2 gap-3">
      <div class="rounded-lg bg-zinc-800/70 p-3 text-center">
        <p class="text-xs uppercase tracking-wide text-zinc-400">Period</p>
        <p class="text-2xl font-semibold">{{ gameState.period ?? '--' }}</p>
      </div>
      <div class="rounded-lg bg-zinc-800/70 p-3 text-center">
        <p class="text-xs uppercase tracking-wide text-zinc-400">Clock</p>
        <p class="text-2xl font-semibold tabular-nums">{{ formattedClock }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useScoreboardStore } from '../../stores/scoreboard'
import { useFormattedDurationClock } from '../../composables/useFormattedDurationClock'

const scoreboardStore = useScoreboardStore()
const { gameState, status } = storeToRefs(scoreboardStore)

const formattedClock = useFormattedDurationClock(() => gameState.value.clockMs)
const formattedIntermissionClock = useFormattedDurationClock(() => gameState.value.intermissionTime)
</script>
