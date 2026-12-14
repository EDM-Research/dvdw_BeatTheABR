import { ControlsElement } from "./controls";
import { VideoElement } from "./video";
import * as ph from "phaser";
import { Height, Width } from "./layout";
import { Difficulties } from "./rules";
import { Scene } from "./scenes/base";
import { DemoScene } from "./scenes/demo";
import { FlappyScene } from "./scenes/flappy";
import { KaraokeScene } from "./scenes/karaoke";

export class GameElement {
    video: VideoElement;
    controls: ControlsElement;
    engine: ph.Game;

    state: string;

    constructor(parent: HTMLElement, video: VideoElement, controls: ControlsElement) {
        this.video = video;
        this.controls = controls;

        let states: any = {
            'demo': 'Demo',
            'flappy': 'Flappy ABR',
            'karaoke': 'Bit Rate Optimizer',
        };

        // setup controls
        this.controls.resetBtn.onclick = () => { this.reset(); };
        this.controls.reloadBtn.onclick = () => { window.location.reload(); };
        this.controls.setStates(states);
        this.controls.stateSelect.onchange = () => {
            let nstate = this.controls.stateSelect.selectedOptions[0].value;
            this.engine.scene.switch(this.state, nstate);
            this.state = nstate;

            this.reset();
        };

        this.controls.setDifficulties(Object.keys(Difficulties));

        this.engine = new ph.Game({
            width: Width,
            height: Height,
            physics: {
                default: 'arcade',
                arcade: {
                    debug: false,
                }
            },
            parent: parent,
        });

        this.engine.scene.add('karaoke', new KaraokeScene(this));
        this.engine.scene.add('flappy', new FlappyScene(this));
        this.engine.scene.add('demo', new DemoScene(this), true);
        this.state = 'demo';
    }

    public reset() {
        this.video.reset();
        this.controls.reset();

        (<Scene>this.engine.scene.getScene(this.state)).reset();
    }
}
