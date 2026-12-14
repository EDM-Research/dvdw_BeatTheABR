// Game rules shared by the browser code and the server.

export const Difficulties = { Easy: 1, Medium: 1.5, Hard: 2 };
export type Difficulty = keyof typeof Difficulties;

export const RoundMs = 60 * 1000;

/** Number of video qualities listed in index.ts. */
export const QualityLevels = 4;

/** Games with a scoreboard, with the most points per second on Easy. */
export const Games = {
    flappy: { pointsPerSecond: 1 },
    karaoke: { pointsPerSecond: QualityLevels },
};
export type GameName = keyof typeof Games;

export const MaxNameLength = 30;

/** Highest score a round can reach, with some slack for the last frame. */
export function maxScore(game: GameName, difficulty: Difficulty): number {
    return RoundMs / 1000 * Games[game].pointsPerSecond * Difficulties[difficulty] + 5;
}
