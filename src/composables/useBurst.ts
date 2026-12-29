import { nextTick, ref } from 'vue'
import type { Ref } from 'vue'

/** Plays the burst animation of a logo: put the "bursting" class and the "--bursts" variable on its svg. */
export function useBurst(logo: Readonly<Ref<SVGSVGElement | null>>) {
  const bursting = ref(false)
  const bursts = ref(1)

  /** Plays the animation, several times in a row if asked. Called again while it plays, it starts over. */
  async function burst(times = 1) {
    bursting.value = false
    bursts.value = times
    await nextTick()
    // Without this, the browser doesn't notice that the class was removed, and doesn't restart the animation
    logo.value?.getBoundingClientRect()
    bursting.value = true
  }

  return { bursting, bursts, burst }
}
