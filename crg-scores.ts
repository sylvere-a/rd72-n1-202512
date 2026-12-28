export interface CrgScores {
	/** Id of the game loaded in CRG */
	game: string;
	team1: number;
	team2: number;
}

const PATHS = {
	game: "ScoreBoard.CurrentGame.Game",
	team1: "ScoreBoard.CurrentGame.Team(1).Score",
	team2: "ScoreBoard.CurrentGame.Team(2).Score",
};

/** Follows the scores of CRG's current game. `current()` is null while they are unknown. */
export function followCrgScores(url: string, onChange: () => void) {
	let state: Record<string, unknown> = {};
	let socket: WebSocket | undefined;
	let retry: NodeJS.Timeout | undefined;
	let settle: NodeJS.Timeout | undefined;
	let stopped = false;

	function connect() {
		const ws = new WebSocket(url);
		socket = ws;
		// Without wsproxy running, the connection can hang instead of failing
		const timeout = setTimeout(() => reconnect(), 3000);
		const ping = setInterval(() => {
			if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: "Ping" }));
		}, 30000);

		function reconnect() {
			if (socket !== ws) return;
			socket = undefined;
			state = {};
			clearTimeout(timeout);
			clearInterval(ping);
			clearTimeout(settle);
			ws.close();
			if (!stopped) retry = setTimeout(connect, 2000);
		}

		ws.onopen = () => {
			clearTimeout(timeout);
			ws.send(JSON.stringify({ action: "Register", paths: Object.values(PATHS) }));
		};
		ws.onmessage = (event) => {
			if (socket !== ws) return;
			try {
				Object.assign(state, JSON.parse(String(event.data)).state);
			} catch {
				return;
			}
			// When CRG loads another game, its 0-0 could arrive just before its id: wait for both
			clearTimeout(settle);
			settle = setTimeout(onChange, 300);
		};
		ws.onerror = reconnect;
		ws.onclose = reconnect;
	}

	connect();

	return {
		current(): CrgScores | null {
			const game = state[PATHS.game];
			const team1 = state[PATHS.team1];
			const team2 = state[PATHS.team2];
			if (typeof game !== "string" || !game || typeof team1 !== "number" || typeof team2 !== "number") return null;
			return { game, team1, team2 };
		},
		stop() {
			stopped = true;
			clearTimeout(retry);
			clearTimeout(settle);
			socket?.close();
		},
	};
}
