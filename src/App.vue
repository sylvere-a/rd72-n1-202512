<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { startLiveData } from './stores/appData'
import { useScoreboardStore } from './stores/scoreboard'
import Program from './components/Program.vue'
import Overlay from './components/Overlay.vue'
import VideoTitle from './components/VideoTitle.vue'
import Admin from './components/Admin.vue'

const routes = {
  "/": Program,
  "overlay": Overlay,
  "video": VideoTitle,
  "admin": Admin,
}

const currentPath = ref<string>(window.location.hash)
const scoreboardStore = useScoreboardStore()

const currentView = computed(() => {
  const key = (currentPath.value.slice(1) || "/") as keyof typeof routes
  return routes[key]
})

onMounted(() => {
  startLiveData()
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
