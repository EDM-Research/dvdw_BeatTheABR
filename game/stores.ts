import type { ScoreEntry, Scores } from "./ranking";
import type { GameName } from "./rules";

export interface ScoreStore {
    load(): Promise<Scores>;
    /** Resolves to false if the score could not be saved. */
    save(game: GameName, entry: ScoreEntry): Promise<boolean>;
}

/** Scores shared by everyone who uses the same server. */
export const serverStore: ScoreStore = {
    async load() {
        const response = await fetch('./scoreboard/get');
        return response.json();
    },
    save(game, entry) {
        return fetch('./scoreboard/post', {
            method: 'POST',
            body: JSON.stringify({ game, ...entry }),
        }).then(response => response.ok, () => false);
    },
};

const StorageKey = 'beat-the-abr-scores';

/** Scores kept in this browser only. */
export function browserStore(storage: () => Pick<Storage, 'getItem' | 'setItem'>): ScoreStore {
    const read = (): Scores => JSON.parse(storage().getItem(StorageKey) ?? '{}');

    return {
        async load() {
            return read();
        },
        async save(game, entry) {
            // storage can be full or blocked; unreadable scores are not overwritten
            try {
                const scores = read();
                (scores[game] ??= []).push(entry);
                storage().setItem(StorageKey, JSON.stringify(scores));
                return true;
            } catch {
                return false;
            }
        },
    };
}
