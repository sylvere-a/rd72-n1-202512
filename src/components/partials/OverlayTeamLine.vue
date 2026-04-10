<template>
    <div class="flex flex-row items-center gap-1">
        <p>{{ teamName }}</p>
        <p>{{ teamScore }}</p>
        <p>({{ teamJamScore }})</p>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    teamName: string,
    teamScore: number,
    teamJamScore: number,
}>()
</script>