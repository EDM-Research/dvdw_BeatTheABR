import * as ph from "phaser";
import type { GameElement } from "../game";
import { Black } from "../layout";
import { Difficulties, Difficulty, RoundMs } from "../rules";

export abstract class Scene extends ph.Scene {
    readonly ge: GameElement;

    constructor(game: GameElement) {
        super();
        this.ge = game;
    }

    public abstract reset(): void;
}

/** A scene played as one timed round, after which the score can be submitted. */
export abstract class TimedScene extends Scene {
    timerText: ph.GameObjects.Text | undefined;

    timer = RoundMs;
    started = false;
    ended = false;
    diffMod = 1;

    /** Fixed when the round begins, so changing the dropdown later has no effect. */
    private difficulty: Difficulty | null = null;

    public reset() {
        this.timer = RoundMs;
        this.started = false;
        this.ended = false;
        this.diffMod = 1;
        this.difficulty = null;
    }

    protected addTimerText() {
        this.timerText = this.add.text(10, 20, 'Time Left: ', { fontSize: 30, color: Black.toString() });
    }

    protected showTimeLeft() {
        this.timerText?.setText('Time left: ' + Math.round(this.timer / 1000) + 's');
    }

    /** Returns true on the first frame of a round only. */
    protected beginRound(): boolean {
        if (this.difficulty) {
            return false;
        }
        this.difficulty = this.ge.controls.difficultySelect.value as Difficulty;
        this.diffMod = Difficulties[this.difficulty];
        return true;
    }

    protected countDown(delta: number) {
        this.timer -= delta;
        if (this.timer <= 0) {
            this.timer = 0;
            this.started = false;
            this.ended = true;
            this.ge.video.pause();
            this.ge.controls.enableScoreSubmit(this.difficulty!);
        }
    }
}
