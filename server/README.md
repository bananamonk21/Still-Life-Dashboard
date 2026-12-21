# How Still Life reports completed rounds

The [Roblox game server](https://github.com/bananamonk21/Still-Life) submits a result when a round ends. The [log-round function](https://github.com/bananamonk21/Still-Life/tree/main/supabase/functions/log-round) validates the request and writes the result to PostgreSQL. This folder contains the code that serves summaries to the [dashboard](../).

## From game results to a chart

1. [summary.sql](summary.sql) groups completed rounds from published servers by difficulty, statue count, team size and portrait order. It excludes Studio tests. Two players escaping together count as one round.
2. The [gallery-stats Edge Function](gallery-stats/index.ts) returns at most 24 groups. Each row gives the number of rounds, escapes, total escape time and captures after zero, one or two scans.
3. The dashboard combines matching groups when a visitor changes the filters. It divides total escapes by total rounds and total escape time by the number of escapes. This gives each round equal weight even when one mode is played far more often than another.

For example, if one mode has one escape in two rounds and another has nine in ten, the combined escape rate is 10 out of 12, or 83.3%. If there are no escapes, the average escape time is undefined.

The chart uses the number of completed scans and the portrait order to infer the next target at capture. It cannot tell where a player was standing, why they were caught or how many people quit before finishing.

## Running a separate copy

The front end can run in Demo mode without Supabase. For a separate deployment, start with the game's [database schema and logging instructions](https://github.com/bananamonk21/Still-Life/tree/main/supabase). On PostgreSQL 15 or later, create the view once with [summary.sql](summary.sql). If the view already exists, skip creation.

Run [verify.sql](verify.sql) in the Supabase SQL editor. The first query checks the permissions of the anonymous, authenticated and service roles. The other queries compare the grouped view with totals from completed live rounds. An empty view is expected until a published server records a result.

Deploy [index.ts](gallery-stats/index.ts) on Supabase as `gallery-stats`. The public dashboard uses an unauthenticated GET request to this function. The function reads its database credentials from the Supabase runtime. Keep all credentials in that environment. Configure only the public function URL in `LIVE_URL` in the dashboard's `data.js`.

GitHub Pages serves the front end. Publishing these source files to GitHub does not change a running database or deploy an Edge Function.
