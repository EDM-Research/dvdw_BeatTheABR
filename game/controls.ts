import { Difficulty, GameName, MaxNameLength } from "./rules";
import { scoreStore } from "./scorestore";

export interface VideoInfo {
    title: string;
    summary: string;
    /** Shown under the player, may contain markup. */
    help: string;
    length: string;
}

/** Keeps a mouse click from focusing a button, so that Space stays a game key. */
function keepFocus(button: HTMLButtonElement) {
    button.onmousedown = (event) => event.preventDefault();
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
}

function videoCard(thumbnail: string, badge: string, title: string, summary: string, icon = '') {
    const card = element('button', 'video-card');
    card.type = 'button';
    keepFocus(card);

    const thumb = element('span', `thumb thumb-${thumbnail}`, icon);
    thumb.dataset.badge = badge;
    const text = element('span');
    text.append(element('strong', '', title), element('small', '', 'UHasselt EDM'), element('small', '', summary));
    card.append(thumb, text);
    return card;
}

export class ControlsElement {
    scoreElement: HTMLElement;
    scoreValue: number;
    resetBtn: HTMLButtonElement;
    reloadBtn: HTMLButtonElement;
    nameInput: HTMLInputElement;
    scoreSubmit: HTMLButtonElement;

    /** The selected game. */
    state = '';
    difficulty: Difficulty = 'Medium';
    onStateChange: (state: string) => void = () => { };

    private chips: HTMLElement;
    private playlist: HTMLElement;
    private cards: Record<string, HTMLButtonElement> = {};
    private progressBar: HTMLElement | null = null;
    private shownScore = '';
    private shownProgress = '';
    private videos: Record<string, VideoInfo> = {};

    /** Set while a finished round waits to be submitted. */
    private finished: { difficulty: Difficulty } | null = null;

    constructor(parent: HTMLElement) {
        const round = element('section', 'round');
        const score = element('div', 'score');
        this.scoreElement = element('strong');
        score.append(element('span', '', 'Score'), this.scoreElement);
        this.scoreValue = 0;
        this.score = 0;

        const form = element('form', 'submit');
        this.nameInput = element('input');
        this.nameInput.placeholder = 'Add your name...';
        this.nameInput.type = 'text';
        this.nameInput.maxLength = MaxNameLength;
        this.nameInput.disabled = true;
        this.scoreSubmit = element('button', '', 'Submit score');
        this.scoreSubmit.disabled = true;
        form.onsubmit = (event) => {
            event.preventDefault();
            this.submitScore();
        };
        form.append(this.nameInput, this.scoreSubmit);
        round.append(score, form);

        this.chips = element('div', 'chips');
        this.playlist = element('div');

        this.resetBtn = videoCard('restart', 'REPLAY', 'Restart round', 'Start over with a score of zero', '↻');
        this.reloadBtn = videoCard('reload', 'FIX', 'Reload page', 'When the video gets stuck', '⟳');

        parent.append(round, this.chips, this.playlist, this.resetBtn, this.reloadBtn);
    }

    public reset() {
        this.score = 0;
        this.setProgress(0);
        this.finished = null;
        this.nameInput.disabled = true;
        this.scoreSubmit.disabled = true;
        this.scoreSubmit.innerText = 'Submit score';
        this.lockDifficulty(false);
    }

    /** The difficulty cannot change during a round, so the chips are disabled. */
    public lockDifficulty(locked: boolean) {
        for (const chip of this.chips.children) {
            (chip as HTMLButtonElement).disabled = locked;
        }
    }

    private async submitScore() {
        const finished = this.finished;
        const name = this.nameInput.value.trim();
        if (!finished || !name) {
            return;
        }
        this.scoreSubmit.disabled = true;

        const saved = await scoreStore.save(this.state as GameName, {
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
            this.scoreSubmit.innerText = 'Submit score';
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
        // called every frame, so only touch the page on a change
        const shown = String(Math.round(v));
        if (shown !== this.shownScore) {
            this.shownScore = shown;
            this.scoreElement.textContent = shown;
        }
    }

    public enableScoreSubmit(difficulty: Difficulty) {
        this.finished = { difficulty };
        this.nameInput.disabled = false;
        this.scoreSubmit.disabled = false;
    }

    /** How far the round is, from 0 to 1. */
    public setProgress(fraction: number) {
        this.progressBar ??= document.getElementById('progress');
        const width = `${(fraction * 100).toFixed(1)}%`;
        if (this.progressBar && width !== this.shownProgress) {
            this.shownProgress = width;
            this.progressBar.style.width = width;
        }
    }

    public setStates(videos: Record<string, VideoInfo>, selected: string) {
        this.videos = videos;
        for (const [state, video] of Object.entries(videos)) {
            const card = videoCard(state, video.length, video.title, video.summary);
            card.onclick = () => {
                if (state !== this.state) {
                    this.select(state);
                    this.onStateChange(state);
                }
            };
            this.cards[state] = card;
            this.playlist.appendChild(card);
        }
        this.select(selected);
    }

    public setDifficulties(difficulties: Difficulty[]) {
        difficulties.forEach(difficulty => {
            const chip = element('button', 'chip', difficulty);
            chip.type = 'button';
            keepFocus(chip);
            chip.setAttribute('aria-pressed', String(difficulty === this.difficulty));
            chip.onclick = () => {
                this.difficulty = difficulty;
                for (const other of this.chips.children) {
                    other.setAttribute('aria-pressed', String(other === chip));
                }
            };
            this.chips.appendChild(chip);
        });
    }

    private select(state: string) {
        this.state = state;
        for (const [name, card] of Object.entries(this.cards)) {
            card.setAttribute('aria-current', String(name === state));
        }
        document.getElementById('now-title')!.textContent = this.videos[state].title;
        document.getElementById('now-help')!.innerHTML = this.videos[state].help;
    }
}
