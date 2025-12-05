<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { store } from './store.ts'
import Program from './components/Program.vue'
import Overlay from './components/Overlay.vue'

const routes = {
  "/": Program,
  "overlay": Overlay
}

const currentPath = ref<string>(window.location.hash)

const refreshData = async () => {
  store.data = await fetch(`games.json`).then((value) => value.json())
}

const currentView = computed(() => {
  const key = (currentPath.value.slice(1) || "/") as keyof typeof routes
  return routes[key]
})

onMounted(() => {
  refreshData()
})

window.addEventListener('hashchange', () => {
  currentPath.value = window.location.hash
})
</script>

<template>
  <Component :is="currentView"></Component>
</template>

<style scoped></style>
