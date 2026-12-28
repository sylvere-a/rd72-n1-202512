import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

/** Formats a duration as mm:ss, or hh:mm:ss from one hour up. */
export function useFormattedDurationClock(
  durationMs: MaybeRefOrGetter<number | null | undefined>,
  fallback = '--:--'
) {
  return computed(() => {
    const ms = toValue(durationMs)
    if (ms == null) return fallback

    const totalSeconds = Math.max(0, Math.floor(ms / 1000))
    const pad = (value: number) => String(value).padStart(2, '0')
    const hours = Math.floor(totalSeconds / 3600)
    const time = `${pad(Math.floor(totalSeconds / 60) % 60)}:${pad(totalSeconds % 60)}`
    return hours > 0 ? `${pad(hours)}:${time}` : time
  })
}
