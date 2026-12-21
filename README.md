# Still Life · Round report

[Open the dashboard](https://bananamonk21.github.io/Still-Life-Dashboard/) ·
[Play Still Life](https://www.roblox.com/games/94532746720517/Still-Life)

A browser dashboard for a solo and co-op Roblox horror game. Switch to Demo
for 120 fictional rounds. Live requires a configured summary endpoint.

## What the charts measure

- Escape rate is escapes divided by completed rounds. A co-op game counts once.
- Escape time runs from the first valid scan input to a successful exit.
- The portrait chart estimates which painting was next when the statue caught
  the players. Route 213 with one completed scan points to The Architect.
- These totals exclude sessions abandoned before a logged result. They cannot
  measure unique players, retention or the player's location.

## Run locally

Open index.html in a browser. Open checks.html for 16 fixture checks.
The frontend uses HTML, CSS and JavaScript without a build step.

## Data flow

Roblox sends completed rounds to the existing log-round function.
A PostgreSQL view groups published rounds by mode. A separate Supabase
Edge Function returns totals for the dashboard. The browser filters those
rows locally. No private keys belong in this repository.

## Verify a change

Select Hard, two statues, Solo and 123 in Demo. Expect four rounds,
zero escapes and no average escape time. Switch to 213 for an empty result.
