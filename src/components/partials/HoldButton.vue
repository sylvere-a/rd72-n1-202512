<template>
	<button
		type="button"
		:disabled="disabled"
		class="relative flex cursor-pointer touch-manipulation items-center justify-center overflow-hidden rounded select-none [-webkit-touch-callout:none] disabled:cursor-not-allowed disabled:opacity-40"
		:class="[background, text]"
		@pointerdown="press"
		@pointerup="cancel"
		@pointerleave="cancel"
		@pointercancel="cancel"
		@blur="cancel"
		@contextmenu.prevent
		@keydown.enter.space.prevent="pressKey"
		@keyup.enter.space.prevent="cancel"
	>
		<span
			ref="bar"
			class="absolute inset-0 origin-left"
			:class="fill"
			style="transform: scaleX(0)"
		></span>
		<span class="relative">
			<slot />
		</span>
	</button>
</template>

<script setup lang="ts">
import { onBeforeUnmount, useTemplateRef } from 'vue'

/**
 * A button that must be held down: it fills from left to right, and emits `hold` once full.
 * Releasing it, or leaving it, before that cancels. Colours are Tailwind classes; set the size with `class`.
 */
const props = withDefaults(defineProps<{
	background?: string
	fill?: string
	text?: string
	/** How long to hold, in ms */
	duration?: number
	disabled?: boolean
}>(), {
	background: 'bg-zinc-700',
	fill: 'bg-zinc-400',
	text: 'text-white',
	duration: 800,
})

const emit = defineEmits<{ hold: [] }>()

const bar = useTemplateRef('bar')
let holding: Animation | null = null

function start() {
	bar.value!.getAnimations().forEach((animation) => animation.cancel())
	holding = bar.value!.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: props.duration, fill: 'forwards' })
	holding.onfinish = () => {
		holding?.cancel()
		holding = null
		bar.value?.animate({ transform: ['scaleX(1)', 'scaleX(1)'], opacity: [1, 0] }, 150)
		if (!props.disabled) emit('hold')
	}
}

function cancel() {
	if (!holding) return
	const progress = holding.effect?.getComputedTiming().progress ?? 0
	holding.cancel()
	holding = null
	bar.value?.animate({ transform: [`scaleX(${progress})`, 'scaleX(0)'] }, 150)
}

function press(event: PointerEvent) {
	if (event.button !== 0) return
	// Touch keeps sending events to the pressed element: release it, so that sliding off cancels
	const button = event.currentTarget as HTMLElement
	if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId)
	start()
}

function pressKey(event: KeyboardEvent) {
	if (!event.repeat) start()
}

onBeforeUnmount(() => holding?.cancel())
</script>
