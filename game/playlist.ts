import type { VideoInfo } from "./controls";

/** The games, as listed beside the player. */
export const Playlist: Record<string, VideoInfo> = {
    demo: {
        title: 'Demo',
        summary: 'See what each quality looks like',
        help: '<kbd>Space</kbd> play or pause · <kbd>↑</kbd> <kbd>↓</kbd> change quality',
        length: 'DEMO',
    },
    flappy: {
        title: 'Flappy ABR',
        summary: 'Keep your stream in the air',
        help: '<kbd>Space</kbd> flap. Hitting the top makes the video buffer, hitting the bottom drops the quality.',
        length: '1:00',
    },
    karaoke: {
        title: 'Bit Rate Optimizer',
        summary: 'Pick the best quality in time',
        help: '<kbd>Space</kbd> start · <kbd>↑</kbd> <kbd>↓</kbd> change quality. Higher scores more, red blocks make the video buffer, angry viewers cost 50 points.',
        length: '1:00',
    },
};
