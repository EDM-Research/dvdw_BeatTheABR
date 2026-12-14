/// <reference lib="dom" />
import { rankScores, ScoreEntry } from "./ranking";
import { scoreStore } from "./scorestore";

function textElement(tag: string, className: string, text: string) {
    const element = document.createElement(tag);
    element.className = className;
    element.innerText = text;
    return element;
}

function setScores(entries: ScoreEntry[] | undefined, elementId: string) {
    const rows = rankScores(entries).map((rank, index) => {
        const row = document.createElement('li');
        row.append(
            textElement('span', 'place', String(index + 1)),
            textElement('span', 'names', rank.names),
            textElement('span', 'points', String(rank.score)),
        );
        return row;
    });

    const empty = textElement('li', 'empty', 'No scores yet. Play a round!');
    document.getElementById(elementId)?.replaceChildren(...(rows.length ? rows : [empty]));
}

async function refresh() {
    const data = await scoreStore.load();
    setScores(data['flappy'], 'flappy-scores');
    setScores(data['karaoke'], 'karaoke-scores');
}

refresh();
setInterval(refresh, 5000);
