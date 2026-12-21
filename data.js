const LIVE_URL = "https://jqizdwkiaugpnewqzvjm.supabase.co/functions/v1/gallery-stats";

const demoRows = [
	
	["Gentle_one_solo_123", 10, 8, 320, 0, 1, 1],
	["Gentle_one_duo_123", 10, 9, 378, 0, 0, 1],
	["Gentle_pair_solo_213", 8, 4, 188, 0, 1, 3],
	["Gentle_pair_duo_213", 12, 7, 336, 0, 2, 3],
	["Normal_one_solo_123", 20, 9, 405, 0, 4, 7],
	["Normal_one_duo_213", 15, 9, 432, 0, 2, 4],
	["Normal_pair_solo_213", 5, 2, 110, 0, 1, 2],
	["Normal_pair_duo_123", 10, 4, 208, 0, 3, 3],
	["Hard_one_solo_213", 10, 3, 156, 0, 3, 4],
	["Hard_one_duo_123", 10, 4, 236, 0, 2, 4],
	["Hard_pair_solo_123", 4, 0, 0, 0, 2, 2],
	["Hard_pair_duo_213", 6, 1, 63, 0, 1, 4]
].map(([mode, rounds, escapes, escape_seconds, caught_0, caught_1, caught_2]) => {
	return { mode, rounds, escapes, escape_seconds, caught_0, caught_1, caught_2 };
});

function decode(rows) {
    if (!Array.isArray(rows) || rows.length > 24) {
        throw new Error("Expected a list of up to 24 game modes.");
    }
    const known = new Set();
    const valid = /^(Gentle|Normal|Hard)_(one|pair)_(solo|duo)_(123|213)$/;

    return rows.map(row => {
        if (!row || typeof row.mode !== "string" || !valid.test(row.mode) || known.has(row.mode)) {
            throw new Error("Unknown or duplicate game mode.");
        }
        known.add(row.mode);
        const { rounds, escapes, escape_seconds, caught_0, caught_1, caught_2 } = row;
        const counts = [rounds, escapes, caught_0, caught_1, caught_2];
        if (counts.some(n => !Number.isSafeInteger(n) || n < 0) ||
            rounds < 1 || escapes + caught_0 + caught_1 + caught_2 !== rounds ||
            !Number.isFinite(escape_seconds) || escape_seconds < 0 ||
            (escapes === 0 && escape_seconds !== 0)) {
            throw new Error("Inconsistent counts or times.");
        }
        const [difficulty, statues, team, route] = row.mode.split("_");
        return { ...row, difficulty, statues, team, route };
    });
}

function totals(rows) {
    let rounds = 0;
    let escapes = 0;
    let seconds = 0;
    for (const row of rows) {
        rounds += row.rounds;
        escapes += row.escapes;
        seconds += row.escape_seconds;
    }
    return {
        rounds,
        escapes,
        caught: rounds - escapes,
        rate: rounds ? escapes / rounds : null,
        mean: escapes ? seconds / escapes : null
    };
}

function percent(value) {
    return value === null ? "—" : (100 * value).toFixed(1) + "%";
}
function duration(value) {
    return value === null ? "—" : value.toFixed(1) + " s";
}

function matching(rows, choices) {
    return rows.filter(row => {
        return Object.entries(choices).every(([key, value]) => {
            return value === "" || row[key] === value;
        });
    });
}

function nextCounts(rows) {
    const counts = { "1": 0, "2": 0, "3": 0 };
    for (const row of rows) {
        counts[row.route[0]] += row.caught_0;
        counts[row.route[1]] += row.caught_1;
        counts[row.route[2]] += row.caught_2;
    }
    return counts;
}