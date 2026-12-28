<script setup lang="ts">
import { ref, watch } from 'vue'
import { vSelectOnFocus } from '../../directives/selectOnFocus'

const props = defineProps<{ score: number, label: string }>()
const emit = defineEmits<{ save: [score: number] }>()

const toText = (score: number) => (score > -1 ? String(score) : '')

// Local draft, so that live updates don't overwrite what is being typed
const draft = ref(toText(props.score))
const editing = ref(false)
watch(() => props.score, (score) => { if (!editing.value) draft.value = toText(score) })

function submit() {
	editing.value = false
	const text = draft.value.trim()
	if (!/^\d*$/.test(text)) {
		draft.value = toText(props.score)
		return
	}
	const score = text === '' ? -1 : Number(text)
	draft.value = toText(score)
	emit('save', score)
}
</script>

<template>
	<input v-model="draft" v-select-on-focus type="text" inputmode="numeric" :aria-label="label" placeholder="–"
		class="w-full min-w-0 rounded border border-zinc-600 bg-zinc-900 px-2 py-2 text-center text-xl tabular-nums"
		@input="editing = true" @change="submit" @blur="editing = false">
</template>
