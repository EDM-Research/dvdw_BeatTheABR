import { createScoreStore, parseSubmission } from "./scores";

export function startHTTPServer({
    port = 3000,
    // set HOST=0.0.0.0 to let other machines on the network connect
    hostname = process.env.HOST || 'localhost',
    scoreFile = './data/scores.json',
} = {}) {
    const scores = createScoreStore(scoreFile);

    const server = Bun.serve({
        port,
        hostname,
        // no error pages with stack traces and folder paths
        development: false,
        async fetch(request) {
            const url = new URL(request.url);

            if (url.pathname === '/scoreboard/get') {
                return Response.json(await scores.read());
            }

            if (url.pathname === '/scoreboard/post' && request.method === 'POST') {
                const submission = parseSubmission(await request.json().catch(() => null));
                if (!submission) {
                    return new Response('Invalid score', { status: 400 });
                }
                return Response.json(await scores.add(submission.game, submission.entry));
            }

            const file = Bun.file('./dist' + (url.pathname === '/' ? '/index.html' : url.pathname));
            if (!(await file.exists())) {
                return new Response('Not found', { status: 404 });
            }
            return new Response(file);
        },
    });

    console.log(`Listening on http://${server.hostname}:${server.port}`);
    return server;
}
