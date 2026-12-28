import { computed, reactive } from 'vue'
import { defaultLiveState, type AppData, type LiveState } from '../types'

type AppDataStore = {
  data: AppData | null
  messages: Record<string, string>
  state: LiveState
  isLoading: boolean
  error: string | null
}

export const appDataStore: AppDataStore = reactive({
  data: null,
  messages: {},
  state: { ...defaultLiveState },
  isLoading: false,
  error: null
})

/** The sentence to show on screen: a | in the text is a line break */
export const contextMessage = computed(() => {
  const { messages, state } = appDataStore
  const text = state.message === 'custom' ? state.custom : (messages[state.message] ?? '')
  return text.replace(/\s*\|\s*/g, '\n')
})

async function fetchJson<T>(file: string): Promise<T> {
  const response = await fetch(file, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Failed to load ${file} (${response.status})`)
  try {
    return (await response.json()) as T
  } catch {
    throw new Error(`${file} is not valid JSON`)
  }
}

let lastLoad = 0

export async function loadAppData() {
  const load = ++lastLoad
  appDataStore.isLoading = true
  const [games, messages, state] = await Promise.allSettled([
    fetchJson<AppData>('games.json'),
    fetchJson<Record<string, string>>('messages.json'),
    fetchJson<Partial<LiveState>>('state.json')
  ])
  // A newer load has started: its data is fresher
  if (load !== lastLoad) return

  // A file that fails to load keeps its last good data on screen
  if (games.status === 'fulfilled') appDataStore.data = games.value
  if (messages.status === 'fulfilled') appDataStore.messages = messages.value
  if (state.status === 'fulfilled') appDataStore.state = { ...defaultLiveState, ...state.value }
  const failed = [games, messages, state].find((result) => result.status === 'rejected')
  appDataStore.error = failed ? (failed.reason as Error).message : null
  appDataStore.isLoading = false
}

/** Loads the data, then keeps it up to date: on server push, and every 5 s in case a push is missed. */
export function startLiveData() {
  loadAppData()
  import.meta.hot?.on('live-data:changed', loadAppData)
  setInterval(loadAppData, 5000)
}

async function save(url: string, body: object) {
  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!response.ok) throw new Error((await response.text()) || `Error ${response.status}`)
  await loadAppData()
}

export type GameUpdate = { status?: string; score_a?: number; score_b?: number }

export const saveGame = (day: number, game: number, update: GameUpdate) => save('/api/game', { day, game, ...update })

export const saveSync = (day: number, game: number, update: { sync?: boolean; swapped?: boolean }) =>
  save('/api/sync', { day, game, ...update })

export const saveState = (update: { message?: string; custom?: string }) => save('/api/state', update)
