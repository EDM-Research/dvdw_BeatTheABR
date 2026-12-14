export const Height = 400;
export const Width = 888;
export const Margin = 75;

// match the colours in dist/style.css
const Light = { playfield: 0x68c2e8, lane: 0xffffff, accent: 0xe5162d, text: '#0f0f0f', sprites: '' };
const Dark = { playfield: 0x181c26, lane: 0x39415a, accent: 0xff3347, text: '#f1f1f1', sprites: '-dark' };

/** The colours of the current page theme. */
export function themeColors() {
    return document.documentElement.dataset.theme === 'dark' ? Dark : Light;
}

export const TextStyle = {
    fontFamily: 'Roboto, "Segoe UI", "Noto Sans", Arial, sans-serif',
    fontSize: '22px',
};
