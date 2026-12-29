import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useWebSocket } from '@vueuse/core'

export type ScoreboardStatus = 'connecting' | 'connected' | 'disconnected'

export type GameState = {
  team1Name: string
  team2Name: string
  team1Score: number
  team2Score: number
  team1JamScore: number | null
  team2JamScore: number | null
  period: number | null
  clockMs: number | null
  intermissionTime: number | null
  intermissionRunning: boolean
  gameState: 'Prepared' | 'Running' | 'Finished' | null
  currentPeriodNumber: number | null
  currentJamNumber: number | null
  currentJamTime: number | null
  /** Null until CRG has told */
  inJam: boolean | null
}

function pickLatest<T>(state: Record<string, unknown>, matcher: RegExp): T | null {
  const key = Object.keys(state).find((k) => matcher.test(k))
  if (!key) return null
  return state[key] as T
}

export const useScoreboardStore = defineStore('scoreboard', () => {
  const websocketPath = ref('/WS/')
  const isConnected = ref(false)
  const scoresReceived = ref(false)

  const gameState = ref<GameState>({
    team1Name: 'Team 1',
    team2Name: 'Team 2',
    team1Score: 0,
    team2Score: 0,
    team1JamScore: null,
    team2JamScore: null,
    period: null,
    clockMs: null,
    intermissionTime: null,
    intermissionRunning: false,
    gameState: null,
    currentPeriodNumber: null,
    currentJamNumber: null,
    currentJamTime: null,
    inJam: null
  })

  const wsUrl = computed(() => {
    const wsBaseUrl = String(import.meta.env.VITE_WS_BASE_URL ?? '').trim()
    if (wsBaseUrl) {
      const base = new URL(wsBaseUrl)
      const protocol = base.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${protocol}//${base.host}${websocketPath.value}`
    }
    if (!import.meta.env.SSR && typeof window !== 'undefined') {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${protocol}//${window.location.host}${websocketPath.value}`
    }
    return `ws://localhost${websocketPath.value}`
  })

  function applyStateUpdate(state: Record<string, unknown>) {
    const team1Name = pickLatest<string>(state, /CurrentGame\.Team\(1\)\.Name$/)
    const team2Name = pickLatest<string>(state, /CurrentGame\.Team\(2\)\.Name$/)
    const team1Score = pickLatest<number>(state, /CurrentGame\.Team\(1\)\.Score$/)
    const team2Score = pickLatest<number>(state, /CurrentGame\.Team\(2\)\.Score$/)
    const team1JamScore = pickLatest<number>(state, /CurrentGame\.Team\(1\)\.JamScore$/)
    const team2JamScore = pickLatest<number>(state, /CurrentGame\.Team\(2\)\.JamScore$/)
    const period = pickLatest<number>(state, /CurrentGame\.Clock\(Period\)\.Number$/)
    const clockMs = pickLatest<number>(state, /CurrentGame\.Clock\(Period\)\.Time$/)
    const currentJamTime = pickLatest<number>(state, /CurrentGame\.Clock\(Jam\)\.Time$/)
    const intermissionTime = pickLatest<number>(state, /(?:CurrentGame)\.Clock\(Intermission\)\.Time$/)
    const intermissionRunning = pickLatest<boolean>(state, /(?:CurrentGame)\.Clock\(Intermission\)\.Running$/)
    const gamePhase = pickLatest<'Prepared' | 'Running' | 'Finished'>(state, /(?:CurrentGame)\.State$/)
    const currentPeriodNumber = pickLatest<number>(state, /(?:CurrentGame)\.CurrentPeriodNumber$/)
    const inJam = pickLatest<boolean>(state, /(?:CurrentGame)\.InJam$/)
    const upcomingJamNumber = pickLatest<number>(state, /(?:CurrentGame)\.UpcomingJamNumber$/)

    if (typeof team1Name === 'string') gameState.value.team1Name = team1Name
    if (typeof team2Name === 'string') gameState.value.team2Name = team2Name
    if (typeof team1Score === 'number') gameState.value.team1Score = team1Score
    if (typeof team2Score === 'number') gameState.value.team2Score = team2Score
    if (typeof team1Score === 'number' && typeof team2Score === 'number') scoresReceived.value = true
    if (typeof team1JamScore === 'number') gameState.value.team1JamScore = team1JamScore
    if (typeof team2JamScore === 'number') gameState.value.team2JamScore = team2JamScore
    if (typeof period === 'number') gameState.value.period = period
    if (typeof clockMs === 'number') gameState.value.clockMs = clockMs
    if (typeof currentJamTime === 'number') gameState.value.currentJamTime = currentJamTime
    if (typeof intermissionTime === 'number') gameState.value.intermissionTime = intermissionTime
    if (typeof intermissionRunning === 'boolean') gameState.value.intermissionRunning = intermissionRunning
    if (gamePhase === 'Prepared' || gamePhase === 'Running' || gamePhase === 'Finished')
      gameState.value.gameState = gamePhase
    if (typeof currentPeriodNumber === 'number') gameState.value.currentPeriodNumber = currentPeriodNumber
    if (typeof inJam === 'boolean') gameState.value.inJam = inJam
    if (typeof upcomingJamNumber === 'number') {
      gameState.value.currentJamNumber = Math.max(0, upcomingJamNumber - 1)
    }
  }

  const { status: wsStatus, send, open, close } = useWebSocket(wsUrl, {
    immediate: false,
    autoReconnect: {
      retries: Infinity,
      delay: 1000
    },
    heartbeat: {
      message: JSON.stringify({ action: 'Ping' }),
      interval: 30000
    },
    onConnected() {
      send(
        JSON.stringify({
          action: 'Register',
          paths: [
            'ScoreBoard.CurrentGame.Team(*).Name',
            'ScoreBoard.CurrentGame.Team(*).Score',
            'ScoreBoard.CurrentGame.Team(*).JamScore',
            'ScoreBoard.CurrentGame.Clock(Period).Number',
            'ScoreBoard.CurrentGame.Clock(Period).Time',
            'ScoreBoard.CurrentGame.Clock(Jam).Time',
            'ScoreBoard.CurrentGame.Clock(Intermission).Time',
            'ScoreBoard.CurrentGame.Clock(Intermission).Running',
            'ScoreBoard.CurrentGame.State',
            'ScoreBoard.CurrentGame.CurrentPeriodNumber',
            'ScoreBoard.CurrentGame.UpcomingJamNumber',
            'ScoreBoard.CurrentGame.InJam'
          ]
        })
      )
    },
    onDisconnected() {
      // Jams may start or end meanwhile: once reconnected, that must not look like it just happened
      gameState.value.inJam = null
    },
    onMessage(_, event) {
      try {
        const parsed = JSON.parse(event.data) as { state?: Record<string, unknown> }
        if (parsed.state) applyStateUpdate(parsed.state)
      } catch {
        // Ignore malformed frames
      }
    }
  })

  const status = computed<ScoreboardStatus>(() => {
    if (wsStatus.value === 'OPEN') return 'connected'
    if (wsStatus.value === 'CONNECTING') return 'connecting'
    return 'disconnected'
  })

  /** False until CRG has sent its scores: until then, gameState only holds placeholders */
  const hasScores = computed(() => status.value === 'connected' && scoresReceived.value)

  const intermissionLabel = computed(() => {
    if (gameState.value.intermissionRunning && gameState.value.gameState === 'Prepared') return 'Time to Derby'
    if (gameState.value.intermissionRunning && gameState.value.gameState === 'Running' && gameState.value.currentPeriodNumber === 1) return 'Half-Time'
    return ''
  })

  function connect(path = '/WS/') {
    websocketPath.value = path
    if (isConnected.value) return
    isConnected.value = true
    open()
  }

  function disconnect() {
    isConnected.value = false
    close()
  }

  return {
    gameState,
    status,
    hasScores,
    intermissionLabel,
    connect,
    disconnect
  }
})
