import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { IncomingMessage } from "node:http";
import { basename, resolve } from "node:path";
import type { Plugin } from "vite";
import { followCrgScores } from "./crg-scores.ts";
import { defaultLiveState, type AppData, type GameData, type LiveState } from "./src/types.ts";

const STATUSES = ["pending", "active", "done"];

const isScore = (value: unknown) => Number.isInteger(value) && (value as number) >= -1;

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
	let body = "";
	for await (const chunk of req) body += chunk;
	return JSON.parse(body);
}

function readJson<T>(path: string): T {
	return JSON.parse(readFileSync(path, "utf8")) as T;
}

function writeJson(path: string, data: unknown) {
	writeFileSync(path, JSON.stringify(data, null, "\t") + "\n");
}

const readState = (path: string): LiveState => ({ ...defaultLiveState, ...readJson<Partial<LiveState>>(path) });

function updateGame(path: string, body: Record<string, unknown>) {
	const data = readJson<AppData>(path);
	const target = data.days[body.day as number]?.games[body.game as number];
	if (!target) throw new Error("Unknown game");

	if (body.status !== undefined) {
		if (!STATUSES.includes(body.status as string)) throw new Error("Invalid status");
		target.status = body.status as GameData["status"];
	}
	for (const key of ["score_a", "score_b"] as const) {
		if (body[key] === undefined) continue;
		if (!isScore(body[key])) throw new Error("Invalid score");
		target[key] = body[key] as number;
	}

	// Only one active game: the former one is done if it has scores, pending otherwise
	if (body.status === "active") {
		for (const game of data.days.flatMap((day) => day.games)) {
			if (game === target || game.status !== "active") continue;
			game.status = game.score_a > -1 && game.score_b > -1 ? "done" : "pending";
		}
	}
	writeJson(path, data);
}

function updateState(path: string, body: Record<string, unknown>) {
	const state = readState(path);
	for (const key of ["message", "custom"] as const) {
		if (body[key] === undefined) continue;
		if (typeof body[key] !== "string") throw new Error(`Invalid ${key}`);
		state[key] = body[key];
	}
	writeJson(path, state);
}

/** Dev server only: saves the admin page's changes to public/*.json and tells open screens to re-read them. */
export default function liveData({ scoreboard }: { scoreboard: string }): Plugin {
	return {
		name: "live-data",
		apply: "serve",
		configResolved(config) {
			// Must exist before Vite lists the public files, or it isn't served until the next start
			const path = resolve(config.publicDir, "state.json");
			if (!existsSync(path)) writeJson(path, defaultLiveState);
		},
		configureServer(server) {
			const file = (name: string) => resolve(server.config.publicDir, name);
			const gamesPath = file("games.json");
			const statePath = file("state.json");
			const watched = [gamesPath, statePath, file("messages.json")];
			const notify = () => server.ws.send("live-data:changed");

			/** Copies CRG's scores to the synced game, or stops the sync if it no longer applies */
			function applySync() {
				try {
					const state = readState(statePath);
					if (!state.sync) return;
					const { day, game, crgGame } = state.sync;
					const data = readJson<AppData>(gamesPath);
					const target = data.days[day]?.games[game];
					const scores = crg.current();

					// If CRG has loaded another game, its scores must not replace the ones of this game
					if (target?.status !== "active" || (scores && scores.game !== crgGame)) {
						writeJson(statePath, { ...state, sync: null });
						notify();
						return;
					}
					if (!scores) return;

					const isSwapped = state.swapped.includes(`${day}-${game}`);
					const [score_a, score_b] = isSwapped ? [scores.team2, scores.team1] : [scores.team1, scores.team2];
					if (target.score_a === score_a && target.score_b === score_b) return;
					Object.assign(target, { score_a, score_b });
					writeJson(gamesPath, data);
					notify();
				} catch (error) {
					server.config.logger.error(`CRG sync: ${error instanceof Error ? error.message : error}`);
				}
			}

			function updateSync(body: Record<string, unknown>) {
				const { day, game } = body as { day: number; game: number };
				const target = readJson<AppData>(gamesPath).days[day]?.games[game];
				if (!target) throw new Error("Unknown game");
				const state = readState(statePath);
				const key = `${day}-${game}`;

				if (typeof body.swapped === "boolean") {
					state.swapped = state.swapped.filter((other) => other !== key);
					if (body.swapped) state.swapped.push(key);
				}
				if (body.sync === true) {
					const scores = crg.current();
					if (target.status !== "active") throw new Error("Only the active game can be synced");
					if (!scores) throw new Error("CRG is not connected");
					state.sync = { day, game, crgGame: scores.game };
				} else if (body.sync === false) {
					state.sync = null;
				}
				writeJson(statePath, state);
			}

			const crg = followCrgScores(scoreboard, applySync);
			server.httpServer?.once("close", crg.stop);

			// Also covers manual edits of the files
			server.watcher.add(watched);
			server.watcher.on("change", (path) => {
				if (!watched.includes(resolve(path))) return;
				notify();
				applySync();
			});

			// Vite streams public files, so a save during the transfer could send a corrupt one.
			// Reading in one go can't overlap with a save.
			server.middlewares.use((req, res, next) => {
				const path = watched.find((path) => req.url === `/${basename(path)}`);
				if (!path || req.method !== "GET" || !existsSync(path)) return next();
				res.setHeader("Content-Type", "application/json");
				res.setHeader("Cache-Control", "no-store");
				res.end(readFileSync(path));
			});

			server.middlewares.use("/api/", async (req, res) => {
				const update = new Map([
					["/game", (body: Record<string, unknown>) => updateGame(gamesPath, body)],
					["/state", (body: Record<string, unknown>) => updateState(statePath, body)],
					["/sync", updateSync],
				]).get(req.url ?? "");
				if (req.method !== "PATCH" || !update) {
					res.statusCode = 404;
					res.end("Not found");
					return;
				}
				try {
					update(await readBody(req));
					applySync();
					notify();
					res.statusCode = 204;
					res.end();
				} catch (error) {
					res.statusCode = 400;
					res.end(error instanceof Error ? error.message : "Save failed");
				}
			});
		},
	};
}
