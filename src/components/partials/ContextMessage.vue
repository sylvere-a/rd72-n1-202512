<template>
	<p v-if="contextMessage" class="whitespace-pre-line text-5xl text-center text-white">{{ contextMessage }}</p>
</template>

<script setup lang="ts">
import { contextMessage } from '../../stores/appData'
</script>
