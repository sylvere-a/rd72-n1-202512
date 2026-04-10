import { reactive } from 'vue'
import type { AppData } from '../types'

type AppDataStore = {
  data: AppData | null
  isLoading: boolean
  error: string | null
}

export const appDataStore: AppDataStore = reactive({
  data: null,
  isLoading: false,
  error: null
})

export async function loadAppData() {
  appDataStore.isLoading = true
  appDataStore.error = null
  try {
    const response = await fetch('games.json')
    if (!response.ok) {
      throw new Error(`Failed to load games.json (${response.status})`)
    }
    appDataStore.data = (await response.json()) as AppData
  } catch (error) {
    appDataStore.error = error instanceof Error ? error.message : 'Unknown app data load error'
  } finally {
    appDataStore.isLoading = false
  }
}
