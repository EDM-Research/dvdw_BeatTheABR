/// <reference lib="dom" />
// Loaded in <head>, so that the page does not flash in the wrong colours.
// Wrapped in a function, so that no names clash with the other scripts.
(() => {
    const Key = 'beat-the-abr-theme';
    const system = matchMedia('(prefers-color-scheme: dark)');
    const root = document.documentElement;

    function saved() {
        try {
            return localStorage.getItem(Key);
        } catch {
            return null;
        }
    }

    function show(theme: string) {
        root.dataset.theme = theme;
        document.getElementById('theme')?.setAttribute('aria-checked', String(theme === 'dark'));
    }

    // the choice made with the switch, or else the system setting
    const update = () => show(saved() ?? (system.matches ? 'dark' : 'light'));

    update();
    system.addEventListener('change', update);
    addEventListener('storage', update); // switched in another tab

    addEventListener('DOMContentLoaded', () => {
        update();
        const button = document.getElementById('theme');
        if (!button) {
            return;
        }
        // a click must not focus the switch, so that Space stays a game key
        button.onmousedown = (event) => event.preventDefault();
        button.onclick = () => {
            const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            try {
                localStorage.setItem(Key, theme);
            } catch {
                // blocked storage: the choice lasts until the page is closed
            }
            show(theme);
        };
    });
})();
