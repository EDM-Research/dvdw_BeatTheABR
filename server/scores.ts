import { rename } from "node:fs/promises";
import { Difficulties, Difficulty, GameName, Games, MaxNameLength, maxScore } from "../game/rules";
import type { ScoreEntry, Scores } from "../game/ranking";

/** Returns null if the payload is not a score the game could have produced. */
export function parseSubmission(payload: any): { game: GameName, entry: ScoreEntry } | null {
    const { game, name, score, diff } = payload ?? {};

    if (typeof game !== 'string' || !Object.hasOwn(Games, game)) {
        return null;
    }
    const difficulty = (Object.keys(Difficulties) as Difficulty[]).find(d => d[0] === diff);
    if (!difficulty) {
        return null;
    }
    if (typeof name !== 'string' || !name.trim() || name.trim().length > MaxNameLength) {
        return null;
    }
    if (!Number.isInteger(score) || score < 0 || score > maxScore(game as GameName, difficulty)) {
        return null;
    }

    return { game: game as GameName, entry: { name: name.trim(), score, diff } };
}

export function createScoreStore(file: string) {
    // writes run one after another, so that none overwrites another
    let queue: Promise<unknown> = Promise.resolve();

    async function read(): Promise<Scores> {
        const f = Bun.file(file);
        if (!(await f.exists())) {
            return {};
        }
        const text = await f.text();
        return text.trim() ? JSON.parse(text) : {};
    }

    function add(game: GameName, entry: ScoreEntry): Promise<Scores> {
        const result = queue.then(async () => {
            const data = await read();
            (data[game] ??= []).push(entry);
            // rename so that readers never see a half written file
            await Bun.write(file + '.tmp', JSON.stringify(data));
            await rename(file + '.tmp', file);
            return data;
        });
        queue = result.catch(() => { });
        return result;
    }

    return { read, add };
}
