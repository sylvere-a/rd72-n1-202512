export interface LiveState {
	/** Key of a sentence in messages.json, or "custom" */
	message: string;
	custom: string;
	/** The game that follows CRG's scores, and the id of the CRG game it follows */
	sync: { day: number; game: number; crgGame: string } | null;
	/** Games ("day-game") whose teams are in the opposite order in CRG */
	swapped: string[];
}

export const defaultLiveState: LiveState = { message: "", custom: "", sync: null, swapped: [] };

export interface StoreData {
	data: AppData | null;
}

export interface AppData {
	days: Array<DayData>;
	teams: Array<TeamData>;
}

export interface DayData {
	name: string;
	games: Array<GameData>;
}

export interface GameData {
	status: "pending" | "active" | "done";
	time: string;
	team_a: number;
	team_b: number;
	score_a: number;
	score_b: number;
}

export interface TeamData {
	name: string;
	city: string;
}
