import { Difficulty, GameName, MaxNameLength } from "./rules";
import { scoreStore } from "./scorestore";

const controlStyle = ['border', 'border-dark', 'my-3'];

export class ControlsElement {
    scoreElement: HTMLElement;
    scoreValue: number;
    stateSelect: HTMLSelectElement;
    difficultySelect: HTMLSelectElement;
    resetBtn: HTMLButtonElement;
    reloadBtn: HTMLButtonElement;
    nameInput: HTMLInputElement;
    scoreSubmit: HTMLButtonElement;

    /** Set while a finished round waits to be submitted. */
    private finished: { difficulty: Difficulty } | null = null;

    constructor(parent: HTMLElement) {
        this.scoreElement = document.createElement('div');
        this.scoreValue = 0;
        this.styleMessage(this.scoreElement);
        parent.appendChild(this.scoreElement);
        this.score = 0;

        this.nameInput = document.createElement('input');
        this.styleInput(this.nameInput);
        this.nameInput.placeholder = 'Name';
        this.nameInput.type = 'text';
        this.nameInput.maxLength = MaxNameLength;
        this.nameInput.disabled = true;
        parent.appendChild(this.nameInput);

        this.scoreSubmit = document.createElement('button');
        this.styleButton(this.scoreSubmit);
        this.scoreSubmit.innerText = 'Submit Score';
        this.scoreSubmit.disabled = true;
        this.scoreSubmit.onclick = () => { this.submitScore(); };
        parent.appendChild(this.scoreSubmit);

        parent.appendChild(document.createElement('br'));
        parent.appendChild(document.createElement('br'));

        this.stateSelect = document.createElement('select');
        this.styleButton(this.stateSelect);
        this.stateSelect.classList.add('text-center');
        parent.appendChild(this.stateSelect);

        this.difficultySelect = document.createElement('select');
        this.styleButton(this.difficultySelect);
        this.difficultySelect.classList.add('text-center');
        parent.appendChild(this.difficultySelect);

        this.resetBtn = document.createElement('button');
        this.styleButton(this.resetBtn);
        this.resetBtn.innerText = 'Reset';
        parent.appendChild(this.resetBtn);

        this.reloadBtn = document.createElement('button');
        this.styleButton(this.reloadBtn);
        this.reloadBtn.innerText = 'Reload Page';
        parent.appendChild(this.reloadBtn);
    }

    public reset() {
        this.score = 0;
        this.finished = null;
        this.nameInput.disabled = true;
        this.scoreSubmit.disabled = true;
        this.scoreSubmit.innerText = 'Submit Score';
    }

    private async submitScore() {
        const finished = this.finished;
        const name = this.nameInput.value.trim();
        if (!finished || !name) {
            return;
        }
        this.scoreSubmit.disabled = true;

        const saved = await scoreStore.save(this.stateSelect.value as GameName, {
            name,
            score: Math.round(this.scoreValue),
            diff: finished.difficulty[0],
        });

        // the game was reset while the request was running
        if (this.finished !== finished) {
            return;
        }

        if (saved) {
            this.finished = null;
            this.nameInput.value = '';
            this.nameInput.disabled = true;
            this.scoreSubmit.innerText = 'Submit Score';
        } else {
            this.scoreSubmit.disabled = false;
            this.scoreSubmit.innerText = 'Failed, retry';
        }
    }

    public get score(): number {
        return this.scoreValue;
    }

    public set score(v: number) {
        this.scoreValue = v;
        this.scoreElement.innerText = 'Score: ' + Math.round(this.scoreValue);
    }

    public enableScoreSubmit(difficulty: Difficulty) {
        this.finished = { difficulty };
        this.nameInput.disabled = false;
        this.scoreSubmit.disabled = false;
    }

    public setStates(states: any) {
        for (const s in states) {
            if (Object.prototype.hasOwnProperty.call(states, s)) {
                const sk = states[s];
                let option = document.createElement('option');
                option.value = s;
                option.innerText = sk;
                this.stateSelect.appendChild(option);
            }
        }
    }

    public setDifficulties(difficulties: string[]) {
        difficulties.forEach(d => {
            let option = document.createElement('option');
            option.value = d;
            option.innerText = d;
            this.difficultySelect.appendChild(option);
        });
    }

    private styleButton(element: HTMLElement) {
        controlStyle.forEach(styleCLass => {
            element.classList.add(styleCLass);
        });
        element.classList.add('controls-button');
    }

    private styleMessage(element: HTMLElement) {
        controlStyle.forEach(styleCLass => {
            element.classList.add(styleCLass);
        });
        element.classList.add('controls-message', 'text-center', 'fw-bold', 'fs-4', 'py-5');
    }

    private styleInput(element: HTMLElement) {
        element.classList.add('controls-input');
    }
}