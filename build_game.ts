// --local builds a version that needs no score server: scores stay in the browser
const localScores = process.argv.includes('--local');

await Bun.build({
  entrypoints: ["./game/index.ts", "./game/scoreboard.ts", "./game/theme.ts"],
  outdir: "./dist",
  minify: false,
  sourcemap: "inline",
  target: "browser",
  define: { LOCAL_SCORES: String(localScores) },
  plugins: [ /* ... */]
})

console.log(`Built with scores stored ${localScores ? 'in the browser' : 'on the server'}`);
