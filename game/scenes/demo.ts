import * as ph from "phaser";
import type { GameElement } from "../game";
import { Black, Blue, Height, Margin, Red, Width, Yellow } from "../layout";
import { Scene } from "./base";

export class DemoScene extends Scene {
    lineGraphics: ph.GameObjects.Graphics | undefined;
    lineActiveGraphics: ph.GameObjects.Graphics | undefined;

    lines: ph.Geom.Line[];
    pointerPlay: ph.GameObjects.Sprite | undefined;
    pointerPause: ph.GameObjects.Sprite | undefined;

    playing: boolean;
    current: number;

    static readonly PointerX = Width / 3;

    constructor(game: GameElement) {
        super(game);

        this.lines = [];
        this.playing = false;
        this.current = this.ge.video.max - 1;
    }

    public init() {
        this.cameras.main.setBackgroundColor(Blue);

        this.lineGraphics = this.add.graphics({ lineStyle: { width: 4, color: Yellow } });
        this.lineActiveGraphics = this.add.graphics({ lineStyle: { width: 4, color: Red } });
    }

    public preload() {
        this.load.image('play', './assets/play.png');
        this.load.image('pause', './assets/pause.png');
    }

    public create() {
        // setup quality lines
        const lineHeight = (Height - 2 * Margin) / (this.ge.video.max - 1);

        for (let i = 0; i < this.ge.video.max; i++) {

            const h = Margin + i * lineHeight;
            const l = new Phaser.Geom.Line(0, h, Width, h);

            this.lines?.push(l);

            if (i === 0) {
                this.add.text(10, h, 'High Quality', { fontSize: 30, color: Black.toString() });
            } else if (i === this.ge.video.max - 1) {
                this.add.text(10, h, 'Low Quality', { fontSize: 30, color: Black.toString() });
            }
        }

        this.pointerPlay = this.add.sprite(100, 100, 'play');
        this.pointerPause = this.add.sprite(100, 100, 'pause');

        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            let index = this.current;

            if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.SPACE) {
                event.preventDefault();
                this.playing = !this.playing;
                if (this.playing) {
                    this.ge.video.change(this.current);
                    this.ge.video.play();
                } else {
                    this.ge.video.change(this.ge.video.loading);
                }
            } else if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.UP) {
                event.preventDefault();
                index = Math.max(0, this.current - 1);
            } else if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.DOWN) {
                event.preventDefault();
                index = Math.min(this.ge.video.max - 1, this.current + 1);
            }

            if (index !== this.current) {
                // while paused on the loading video, only move the pointer
                if (this.playing || this.ge.video.current !== this.ge.video.loading) {
                    this.ge.video.change(index);
                }
                this.current = index;
            }
        });
    }

    public reset() {
        this.playing = false;
        this.current = this.ge.video.max - 1;
    }

    public update(time: number, delta: number): void {
        this.lineGraphics?.clear();
        this.lineActiveGraphics?.clear();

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

        if (this.playing) {
            this.pointerPause?.setVisible(false);
            this.pointerPlay?.setVisible(true);

            this.pointerPlay?.setPosition(DemoScene.PointerX, currentY);
        } else {
            this.pointerPlay?.setVisible(false);
            this.pointerPause?.setVisible(true);

            this.pointerPause?.setPosition(DemoScene.PointerX, currentY);
        }
    }
}
