/// <reference lib="dom" />
import { rankScores, ScoreEntry } from "./ranking";
import { scoreStore } from "./scorestore";

const Medals = ['gold', 'silver', 'bronze'];

function textElement(tag: string, className: string, text: string) {
    const element = document.createElement(tag);
    element.classList.add(className, 'text-center');
    element.innerText = text;
    return element;
}

function setScores(entries: ScoreEntry[] | undefined, elementId: string) {
    const cards = rankScores(entries).map((rank, place) => {
        const card = document.createElement('div');
        card.classList.add('card', 'p-2');
        if (place < Medals.length) {
            card.classList.add(Medals[place]);
        }
        card.append(
            textElement('h2', 'card-title', rank.names),
            textElement('h4', 'card-subtitle', String(rank.score)),
        );
        return card;
    });

    document.getElementById(elementId)?.replaceChildren(...cards);
}

async function refresh() {
    const data = await scoreStore.load();
    setScores(data['flappy'], 'flappy-scores');
    setScores(data['karaoke'], 'karaoke-scores');
}

refresh();
setInterval(refresh, 5000);
