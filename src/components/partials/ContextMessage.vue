<template>
	<!-- One bar per line, each as long as its text -->
	<div
		v-if="contextMessage"
		class="flex flex-col items-center font-kalam text-4xl font-bold text-center text-black"
	>
		<p
			v-for="(line, index) in contextMessage.split('\n')"
			:key="index"
			class="highlight py-1.5 before:bg-white"
		>{{ line }}</p>
	</div>
</template>

<script setup lang="ts">
import { contextMessage } from '../../stores/appData'
</script>
