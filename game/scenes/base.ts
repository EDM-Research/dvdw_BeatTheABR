import * as ph from "phaser";
import type { GameElement } from "../game";
import { TextStyle, themeColors } from "../layout";
import { Difficulties, Difficulty, RoundMs } from "../rules";

export abstract class Scene extends ph.Scene {
    readonly ge: GameElement;

    constructor(game: GameElement) {
        super();
        this.ge = game;
    }

    public abstract reset(): void;

    /** Call every frame: the page theme can change at any time. */
    protected applyTheme() {
        const colors = themeColors();
        this.cameras.main.setBackgroundColor(colors.playfield);
        return colors;
    }

    protected colorText(text: ph.GameObjects.Text | undefined, color: string) {
        // setColor redraws the text, so only call it on a change
        if (text && text.style.color !== color) {
            text.setColor(color);
        }
    }

    protected setSpriteTexture(sprite: ph.GameObjects.Sprite | undefined, key: string) {
        if (sprite && sprite.texture.key !== key) {
            sprite.setTexture(key);
        }
    }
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
        this.timerText = this.add.text(14, 28, 'Time left: ', TextStyle);
    }

    protected showTimeLeft() {
        this.colorText(this.timerText, this.applyTheme().text);
        this.timerText?.setText('Time left: ' + Math.round(this.timer / 1000) + 's');
        this.ge.controls.setProgress(1 - this.timer / RoundMs);
    }

    /** Returns true on the first frame of a round only. */
    protected beginRound(): boolean {
        if (this.difficulty) {
            return false;
        }
        this.difficulty = this.ge.controls.difficulty;
        this.diffMod = Difficulties[this.difficulty];
        this.ge.controls.lockDifficulty(true);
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
