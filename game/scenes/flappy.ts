import * as ph from "phaser";
import type { GameElement } from "../game";
import { Height, themeColors, Width } from "../layout";
import { TimedScene } from "./base";

export class FlappyScene extends TimedScene {
    bird: ph.Physics.Arcade.Sprite | undefined;
    ceiling: ph.Types.Physics.Arcade.ImageWithStaticBody | undefined;
    ground: ph.Types.Physics.Arcade.ImageWithStaticBody | undefined;
    ceilingPipes: ph.Types.Physics.Arcade.ImageWithDynamicBody[];
    groundPipes: ph.Types.Physics.Arcade.ImageWithDynamicBody[];

    lastJump: number;
    bufferTime: number;
    lqTime: number;

    static readonly CeilingGroundHeight = Height / 20;

    static readonly JumpTime = 500;
    static readonly Jump = 300;
    static readonly Gravity = 0.5918;

    static readonly PipeStart = 500;
    static readonly PipeBuffer = 100;
    static readonly PipeSpacer = 100;
    static readonly PipeWidth = 100;
    static readonly PipeDMin = 100;
    static readonly PipeDMax = 100;

    static readonly BufferTime = 200;

    constructor(game: GameElement) {
        super(game);

        this.ceilingPipes = [];
        this.groundPipes = [];

        this.lastJump = 0;
        this.bufferTime = 0;
        this.lqTime = 0;
    }

    public preload() {
        for (const key of ['bird1', 'bird2', 'bird1-dark', 'bird2-dark']) {
            this.load.image(key, `./assets/${key}.png`);
        }
        this.load.image('green', './assets/green.png');
        this.load.image('green50', './assets/green50.png');
        this.load.image('red', './assets/red.png');
        this.load.image('red50', './assets/red50.png');
    }

    public create() {
        this.ceiling = this.physics.add.staticImage(0, 0, 'red');
        this.ceiling.setScale(Width, FlappyScene.CeilingGroundHeight);
        this.ceiling.setOrigin(0, 0);
        this.ceiling.body.updateFromGameObject();

        this.ground = this.physics.add.staticImage(0, Height - FlappyScene.CeilingGroundHeight, 'green');
        this.ground.setScale(Width, FlappyScene.CeilingGroundHeight);
        this.ground.setOrigin(0, 0);
        this.ground.body.updateFromGameObject();

        for (const suffix of ['', '-dark']) {
            this.anims.create({
                key: 'fly' + suffix,
                frames: [
                    { key: 'bird1' + suffix },
                    { key: 'bird2' + suffix },
                ],
                frameRate: 12,
                repeat: -1
            });
        }
        this.bird = this.physics.add.sprite(Width / 3, Height / 2, 'bird1').play('fly' + themeColors().sprites);
        this.bird.body?.setCircle(17, 20, 15);

        this.addTimerText();

        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.SPACE && !this.ended) {
                event.preventDefault();
                this.started = true;
                if (Date.now() - this.lastJump > FlappyScene.JumpTime) {
                    this.bird?.setVelocityY(-FlappyScene.Jump);
                    //this.bird?.setAccelerationY(FlappyScene.Gravity);

                    this.lastJump = Date.now();
                }
            } else if ([Phaser.Input.Keyboard.KeyCodes.UP, Phaser.Input.Keyboard.KeyCodes.DOWN, Phaser.Input.Keyboard.KeyCodes.LEFT, Phaser.Input.Keyboard.KeyCodes.RIGHT, Phaser.Input.Keyboard.KeyCodes.TAB].includes(event.keyCode)) {
                event.preventDefault();
            }
        });
    }

    public reset() {
        super.reset();
        this.lastJump = 0;
        this.bufferTime = 0;
        this.lqTime = 0;

        [this.ceilingPipes, this.groundPipes].forEach((pipes) => {
            pipes.forEach((p) => {
                p.destroy();
            })
        });

        this.ceilingPipes = [];
        this.groundPipes = [];

        this.bird?.setPosition(Width / 3, Height / 2);
        this.bird?.setVelocityY(0);
    }

    public update(time: number, delta: number): void {
        this.showTimeLeft();
        // does nothing if this animation is already playing
        this.bird?.play('fly' + themeColors().sprites, true);

        if (this.started) {
            if (this.beginRound()) {
                this.ge.video.change(0);
                this.ge.video.play();
            }
            this.bird?.setVelocityY(Math.min(<number>this.bird.body?.velocity.y + FlappyScene.Gravity * delta, FlappyScene.Jump));

            [this.ceilingPipes, this.groundPipes].forEach((pipes) => {
                pipes.forEach(p => {
                    p.setVelocityX(-100 * this.diffMod);
                });
            });

            this.countDown(delta);

            this.bufferTime -= delta;
            //@ts-ignore
            if (this.physics.world.collide(this.bird, this.ceiling) || this.physics.world.overlap(this.bird, this.ceilingPipes)) {
                this.bufferTime = FlappyScene.BufferTime * this.diffMod;
            }

            this.lqTime -= delta;
            //@ts-ignore
            if (this.physics.world.collide(this.bird, this.ground) || this.physics.world.overlap(this.bird, this.groundPipes)) {
                this.lqTime = FlappyScene.BufferTime * this.diffMod;
            }

            if (this.bufferTime > 0) {
                this.ge.video.change(this.ge.video.loading);
            } else if (this.lqTime > 0) {
                this.ge.video.change(this.ge.video.max - 1);
            } else {
                this.ge.video.change(0);
                this.ge.controls.score += delta * this.diffMod / 1000;
            }
        } else {
            this.bird?.setVelocityY(0);
            [this.ceilingPipes, this.groundPipes].forEach((pipes) => {
                pipes.forEach(p => {
                    p.setVelocityX(0);
                });
            });
        }

        let rm = false;
        let np = false;
        [this.ceilingPipes, this.groundPipes].forEach((pipes) => {
            if (pipes.length === 0) { np = true; }
            for (let i = 0; i < pipes.length; i++) {
                const p = pipes[i];
                if (i === 0) {
                    if (p.body.position.x + p.body.width < 0) {
                        rm = true;
                    }
                }

                if (i === pipes.length - 1) {
                    if (p.body.position.x + p.body.width < Width + FlappyScene.PipeBuffer) {
                        np = true;
                    }
                }
            }
        });

        if (rm) {
            [this.ceilingPipes, this.groundPipes].forEach((pipes) => {
                pipes[0].destroy();
                pipes = pipes.splice(0, 1);
            });
        }

        if (np) {
            let rnd = ph.Math.RandomXYZ(new ph.Math.Vector3()).add(new ph.Math.Vector3(1, 1, 1)).divide(new ph.Math.Vector3(2, 2, 2));
            let end: ph.Types.Physics.Arcade.ImageWithDynamicBody | undefined = this.ceilingPipes[this.ceilingPipes.length - 1];
            let nx = FlappyScene.PipeStart;
            if (end && end.body.position.x + end.body.width > FlappyScene.PipeStart) {
                nx = end.body.position.x + end.body.width + FlappyScene.PipeSpacer;
            }

            let w = FlappyScene.PipeWidth + FlappyScene.PipeWidth * rnd.z;

            //celing
            let cp = this.physics.add.image(nx, 0, 'red50');
            let cy = rnd.x / 2 * Height;
            cp.setScale(w, cy);
            cp.setOrigin(0, 0);
            cp.body.updateFromGameObject();
            this.ceilingPipes.push(cp);

            //ground
            let gy = FlappyScene.PipeDMin + ph.Math.Between(0, FlappyScene.PipeDMax);
            let gp = this.physics.add.image(nx, cy + gy, 'green50');
            gp.setScale(w, Height - gy);
            gp.setOrigin(0, 0);
            gp.body.updateFromGameObject();
            this.groundPipes.push(gp);
        }
    }
}
