export interface ScoreEntry {
    name: string;
    score: number;
    diff?: string;
}

/** All scores, per game. */
export type Scores = Record<string, ScoreEntry[]>;

export interface Rank {
    names: string;
    score: number;
}

/** Best scores first. Players with the same score share one place. */
export function rankScores(entries: ScoreEntry[] = [], places = 10): Rank[] {
    const ranks: Rank[] = [];

    for (const entry of [...entries].sort((a, b) => b.score - a.score)) {
        const name = entry.diff ? `${entry.name} [${entry.diff}]` : entry.name;
        const last = ranks[ranks.length - 1];

        if (last && last.score === entry.score) {
            last.names += ' & ' + name;
        } else if (ranks.length < places) {
            ranks.push({ names: name, score: entry.score });
        } else {
            break;
        }
    }

    return ranks;
}
