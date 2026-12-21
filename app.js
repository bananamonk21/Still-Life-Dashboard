const byId = id => document.getElementById(id);
let current = decode(demoRows);

function render() {
    if (current === null) return;
    const choices = Object.fromEntries(new FormData(byId("filters")));
    const rows = matching(current, choices);
    const summary = totals(rows);
    byId("rounds").textContent = summary.rounds.toLocaleString("en-US");
    byId("rate").textContent = percent(summary.rate);
    byId("time").textContent = duration(summary.mean);
    byId("caught").textContent = summary.caught.toLocaleString("en-US");
    byId("empty").hidden = rows.length > 0;
    byId("empty").textContent = current.length === 0
        ? "No live rounds logged yet. Play a published round, then refresh."
        : "No rounds match. Try resetting the filters.";
    drawRates(rows);
    drawPortraits(rows, summary.caught);
    drawTable(rows);
}

render();

byId("filters").addEventListener("change", render);
byId("reset").addEventListener("click", () => {
    byId("filters").reset();
    render();
});

function element(tag, className = "", text = "") {
    const item = document.createElement(tag);
    item.className = className;
    item.textContent = text;
    return item;
}

function bar(label, count, total) {
    const share = total ? count / total : null;
    const row = element("div", "row");
    const reading = element("div", "reading");
    const detail = total ? count + " / " + total + " · " + percent(share) : "—";
    reading.append(element("b", "", label), element("span", "", detail));
    const rail = element("div", "rail");
    const fill = element("div");
    fill.style.width = (share ?? 0) * 100 + "%";
    rail.append(fill);
    row.append(reading, rail);
    return row;
}

function drawRates(rows) {
    const box = byId("rates");
    box.replaceChildren();
    const groups = [
        ["difficulty", "Gentle", "Gentle"],
        ["difficulty", "Normal", "Normal"],
        ["difficulty", "Hard", "Hard"],
        ["team", "solo", "Solo"],
        ["team", "duo", "Co-op"]
    ];
    for (const [key, value, label] of groups) {
        const group = totals(rows.filter(row => row[key] === value));
        box.append(bar(label, group.escapes, group.rounds));
    }
}

function drawPortraits(rows, caught) {
    const counts = nextCounts(rows);
    const names = ["The Architect", "The Curator", "Untitled"];
    const box = byId("portraits");
    box.replaceChildren();
    names.forEach((name, index) => {
        const id = index + 1;
        const line = element("div", "portrait");
        const art = element("div", "print art" + id);
        art.setAttribute("aria-hidden", "true");
        line.append(art, bar(name, counts[id], caught));
        box.append(line);
    });
}

function drawTable(rows) {
    const body = byId("modes");
    body.replaceChildren();
    const ordered = [...rows].sort((a, b) =>
        b.rounds - a.rounds || a.mode.localeCompare(b.mode)
    );
    for (const row of ordered) {
        const summary = totals([row]);
        const values = [
            row.difficulty,
            row.team === "duo" ? "Co-op" : "Solo",
            row.statues === "pair" ? "2" : "1",
            row.route.split("").join(" → "),
            row.rounds,
            row.escapes,
            percent(summary.rate),
            duration(summary.mean)
        ];
        const line = element("tr");
        for (const value of values) line.append(element("td", "", value));
        body.append(line);
    }
}

let pending = null;

function sourceState(isLive, message, failed = false) {
    byId("demo").setAttribute("aria-pressed", String(!isLive));
    byId("live").setAttribute("aria-pressed", String(isLive));
    byId("refresh").hidden = !isLive;
    byId("status").textContent = message;
    byId("status").classList.toggle("error", failed);
}

function showDemo() {
    pending?.abort();
    pending = null;
    current = decode(demoRows);
    sourceState(false, "Demo · Fictional rounds for practice");
    render();
}

async function loadLive() {
    if (!LIVE_URL) return;
    pending?.abort();
    const request = new AbortController();
    pending = request;
    const timeout = setTimeout(() => request.abort(), 12000);
    sourceState(true, "Loading live totals…");
    current = [];
    render();
    byId("empty").hidden = true;
    current = null;
    byId("rounds").textContent = "—";
    byId("caught").textContent = "—";
    try {
        const response = await fetch(LIVE_URL, { signal: request.signal, cache: "no-store" });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const rows = decode(await response.json());
        if (pending !== request) return;
        current = rows;
        const stamp = new Date().toLocaleTimeString();
        sourceState(true, "Live · Published rounds only · Fetched at " + stamp);
        render();
    } catch (error) {
        if (pending !== request) return;
        const reason = request.signal.aborted ? "Timed out" : error.message;
        sourceState(true, "Live unavailable · " + reason + ". Retry or choose Demo.", true);
        byId("empty").hidden = true;
    } finally {
        clearTimeout(timeout);
        if (pending === request) pending = null;
    }
}

byId("live").disabled = !LIVE_URL;
byId("demo").addEventListener("click", showDemo);
byId("live").addEventListener("click", loadLive);
byId("refresh").addEventListener("click", loadLive);
if (LIVE_URL) loadLive();
else showDemo();