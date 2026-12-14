import * as ph from "phaser";
import type { GameElement } from "../game";
import { Height, Margin, themeColors, Width } from "../layout";
import { TimedScene } from "./base";

export class KaraokeScene extends TimedScene {
    lineGraphics: ph.GameObjects.Graphics | undefined;
    lineActiveGraphics: ph.GameObjects.Graphics | undefined;

    lines: ph.Geom.Line[];
    pointerPlay!: ph.Physics.Arcade.Sprite;

    errors: ph.Types.Physics.Arcade.ImageWithDynamicBody[];
    users: ph.Types.Physics.Arcade.SpriteWithDynamicBody[];
    chances: number[];

    current: number;
    bufferTime: number;

    static readonly PointerX = Width / 5;

    static readonly ErrorStart = Width;
    static readonly ErrorBuffer = 50;
    static readonly ErrorSpacer = 100;

    static readonly ErrorChance = 0.5;

    static readonly BufferTime = 200;

    constructor(game: GameElement) {
        super(game);
        this.lines = [];

        this.errors = [];
        this.users = [];
        this.chances = [];

        this.current = 0;
        this.bufferTime = 0;
    }

    public reset() {
        super.reset();
        this.current = 0;
        this.bufferTime = 0;

        this.errors.forEach((e) => { e.destroy(); });
        this.errors = [];

        this.users.forEach((e) => { e.destroy(); });
        this.users = [];
    }

    public init() {
        this.lineGraphics = this.add.graphics();
        this.lineActiveGraphics = this.add.graphics();
    }

    public preload() {
        this.load.image('play', './assets/play.png');
        this.load.image('play-dark', './assets/play-dark.png');
        this.load.image('angry', './assets/angry.png');

        this.load.image('red50', './assets/red50.png');
    }

    public create() {
        // setup quality lines
        const lineHeight = (Height - 2 * Margin) / (this.ge.video.max - 1);

        for (let i = 0; i < this.ge.video.max; i++) {

            const h = Margin + i * lineHeight;
            const l = new Phaser.Geom.Line(0, h, Width, h);

            this.lines?.push(l);

            if (i === 0) {
                this.chances.push(KaraokeScene.ErrorChance);
            } else if (i < this.ge.video.max - 1) {
                this.chances.push(this.chances[i - 1] + ((1 - this.chances[i - 1]) * KaraokeScene.ErrorChance));
            }
        }
        this.chances.push(1);

        this.pointerPlay = this.physics.add.sprite(100, 100, 'play');
        this.pointerPlay.body?.setCircle(25, 0, 0);

        this.addTimerText();

        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            let index = this.current;

            if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.SPACE && !this.ended) {
                event.preventDefault();
                this.started = true;
                this.ge.video.change(this.current);
                this.ge.video.play();
            } else if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.UP && !this.ended) {
                event.preventDefault();
                index = Math.max(0, this.current - 1);
            } else if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.DOWN && !this.ended) {
                event.preventDefault();
                index = Math.min(this.ge.video.max - 1, this.current + 1);
            } else if ([Phaser.Input.Keyboard.KeyCodes.LEFT, Phaser.Input.Keyboard.KeyCodes.RIGHT, Phaser.Input.Keyboard.KeyCodes.TAB].includes(event.keyCode)) {
                event.preventDefault();
            }

            if (index !== this.current) {
                if (this.started) {
                    this.ge.video.change(index);
                }
                this.current = index;
            }
        });
    }

    public update(time: number, delta: number): void {
        const colors = themeColors();
        this.setSpriteTexture(this.pointerPlay, 'play' + colors.sprites);

        this.lineGraphics?.clear().lineStyle(4, colors.lane);
        this.lineActiveGraphics?.clear().lineStyle(4, colors.accent);

        this.showTimeLeft();

        let currentY = 0;

        for (let i = 0; i < this.lines.length; i++) {
            const l = this.lines[i];
            if (i === this.current) {
                this.lineActiveGraphics?.strokeLineShape(l);
                currentY = l.y1;
            } else {
                this.lineGraphics?.strokeLineShape(l);
            }
        }

        this.pointerPlay.setPosition(KaraokeScene.PointerX, currentY);

        if (this.started) {
            this.beginRound();
            this.countDown(delta);

            this.bufferTime -= delta;
            if (this.physics.world.overlap(this.pointerPlay, this.errors)) {
                this.bufferTime = Math.max(this.bufferTime, KaraokeScene.BufferTime * (this.ge.video.max - this.current) * this.diffMod);
            }

            if (this.bufferTime > 0) {
                this.ge.video.change(this.ge.video.loading);
            } else {
                this.ge.video.change(this.current);
                this.ge.controls.score += delta * this.diffMod * (this.ge.video.max - this.current) / 1000;
            }

            if (this.physics.world.overlap(this.pointerPlay, this.users)) {
                for (let i = 0; i < this.users.length; i++) {
                    const u = this.users[i];
                    if (this.physics.world.overlap(this.pointerPlay, u)) {
                        u.setVisible(false);
                        u.setY(Height * 2);
                        this.ge.controls.score = Math.max(0, this.ge.controls.score - 50);
                        break;
                    }
                }
            }

            let newest = this.errors[this.errors.length - 1];
            if (!newest || newest.body.position.x + newest.body.width < Width + KaraokeScene.ErrorBuffer) {
                //new error
                let rnd = ph.Math.RandomXYZ(new ph.Math.Vector3()).add(new ph.Math.Vector3(1, 1, 1)).divide(new ph.Math.Vector3(2, 2, 2));
                let index = this.chances.findIndex((v: number) => { return v >= rnd.x; });

                let nx = KaraokeScene.ErrorStart;
                if (newest && newest.body.position.x + newest.body.width > KaraokeScene.ErrorStart) {
                    nx = newest.body.position.x + newest.body.width + KaraokeScene.ErrorSpacer;
                }

                let height = 0;
                if (index < this.ge.video.max - 1) {
                    height = this.lines[index].y1 + 20;
                }

                let cp = this.physics.add.image(nx, 0, 'red50');
                cp.setScale(KaraokeScene.ErrorSpacer, height);
                cp.setOrigin(0, 0);
                cp.body.updateFromGameObject();
                cp.setVelocityX(-100 * this.diffMod);
                this.errors.push(cp);

                // Users sit on the lowest line. Skip one if the error leaves only
                // that line free, because it could not be avoided.
                if (index !== this.ge.video.max - 2 && rnd.y > 0.5) {
                    let us = this.physics.add.sprite(nx, this.lines[this.ge.video.max - 1].y1 - 50, 'angry');
                    us.setOrigin(0, 0);
                    us.body.updateFromGameObject();
                    us.setVelocityX(-100 * this.diffMod);
                    this.users.push(us);
                }
            }

            let oldest = this.errors[0];
            if (oldest && oldest.body.position.x + oldest.body.width < 0 - KaraokeScene.ErrorSpacer) {
                this.errors[0].destroy();
                this.errors.shift();
            }

            let oldestU = this.users[0];
            if (oldestU && oldestU.body.position.x + oldestU.body.width < 0 - KaraokeScene.ErrorSpacer) {
                this.users[0].destroy();
                this.users.shift();
            }

        } else {
            this.errors.forEach((e) => { e.setVelocityX(0); e.setVelocityY(0); });
            this.users.forEach((e) => { e.setVelocityX(0); e.setVelocityY(0); });
        }
    }
}
