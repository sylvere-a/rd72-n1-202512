<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { loadAppData } from './stores/appData'
import { useScoreboardStore } from './stores/scoreboard'
import Program from './components/Program.vue'
import Overlay from './components/Overlay.vue'
import VideoTitle from './components/VideoTitle.vue'

const routes = {
  "/": Program,
  "overlay": Overlay,
  "video": VideoTitle,
}

const currentPath = ref<string>(window.location.hash)
const scoreboardStore = useScoreboardStore()

const currentView = computed(() => {
  const key = (currentPath.value.slice(1) || "/") as keyof typeof routes
  return routes[key]
})

onMounted(() => {
  loadAppData()
  scoreboardStore.connect()
})

window.addEventListener('hashchange', () => {
  currentPath.value = window.location.hash
})
</script>

<template>
  <Component :is="currentView"></Component>
</template>

<style scoped></style>
