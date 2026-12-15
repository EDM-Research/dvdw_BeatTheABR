# Beat The ABR

![Main screen with the demo](screen.png)

## Games

**Flappy ABR**: flap to keep the stream in the air. Hitting the top makes the video buffer, hitting the bottom drops the quality.

![Flappy ABR, halfway through a round](screen-flappy.png)

**Bit Rate Optimizer**: pick the best quality in time. Higher quality scores more, red blocks make the video buffer, angry viewers cost 50 points.

![Bit Rate Optimizer, halfway through a round](screen-karaoke.png)

## Videos

The videos are not part of this repository. Put these files in `dist/videos/`:

| File | Content |
| --- | --- |
| `360p.mp4`, `180p.mp4`, `90p.mp4`, `44p.mp4` | The same clip from high to low quality |
| `loading.mp4` | Loading animation, also shown before a game starts |
| `blank.png`, `logo.png` | Optional still images shown before a video loads |

## Running

To install dependencies:

```bash
bun install
```

To build:

```bash
bun run build
```

To run:

```bash
bun run start
```

The server is at http://localhost:3000 and only accepts connections from the same
machine. To open it to the network, use `HOST=0.0.0.0 bun run start`. Anyone who
can reach the server can then submit scores.

## Without a score server

```bash
bun run build:local
```

This builds a version that is only static files. Copy the contents of `dist/`,
including `videos/`, to any web host. `bun run build` switches back.

- Scores are kept in the browser's `localStorage`, so each browser has its own
  scoreboard. Clearing the site data removes it.
- Scores in `data/scores.json` do not show up in this version.
- Opening `index.html` directly from disk does not work; it needs a web server.
- The web server must support range requests, or the video cannot seek.
  `python -m http.server` does not.

The pages have a light and a dark theme. They follow the system setting until the
switch in the header is used; that choice is kept in the browser.

To check the code:

```bash
bun run typecheck
bun test
```

This project was created using `bun init` in bun v1.0.7. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

Best experience with Firefox, Chromium implements video seeking incorrectly.