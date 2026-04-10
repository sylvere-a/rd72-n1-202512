import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { useDateFormat } from '@vueuse/core'

export function useFormattedDurationClock(
  durationMs: MaybeRefOrGetter<number | null | undefined>,
  fallback = '--:--'
) {
  const dateValue = computed(() => {
    const ms = toValue(durationMs) ?? 0
    const safeSeconds = Math.max(0, Math.floor(ms / 1000))
    const date = new Date(0)
    date.setHours(0, 0, 0, 0)
    date.setSeconds(safeSeconds)
    return date
  })

  const formatted = useDateFormat(dateValue, 'mm:ss')

  return computed(() => (toValue(durationMs) == null ? fallback : formatted.value))
}
