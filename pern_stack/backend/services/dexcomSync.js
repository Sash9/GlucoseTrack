import { execFile } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { promisify } from "util";
import { sql } from "../config/db.js";

const execFileAsync = promisify(execFile);

const SCRIPT_PATH = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "../background/glucose_test.py"
);

// Dexcom records a reading every 5 minutes, so anything newer than this is current.
const FRESH_SECONDS = 5 * 60;
// Dexcom only returns the last 24 hours.
const MAX_MINUTES = 1440;

let inFlight = null;
let schemaReady = false;

// Syncing relies on timezone-aware timestamps (for the freshness check) and a
// unique index (so overlapping syncs don't store duplicates). Older tables
// need backend/migrations/001_dedupe_and_timestamptz.js first.
export async function checkSchema() {
    const [row] = await sql`
        SELECT
            (SELECT data_type FROM information_schema.columns
             WHERE table_name = 'glucose_readings' AND column_name = 'timestamp') AS data_type,
            EXISTS (SELECT 1 FROM pg_indexes
                    WHERE tablename = 'glucose_readings'
                      AND indexname = 'glucose_readings_timestamp_key') AS has_unique_index
    `;
    schemaReady = row.data_type === "timestamp with time zone" && row.has_unique_index;
    if (!schemaReady) {
        console.warn(
            "⚠️ Dexcom sync disabled: run `node backend/migrations/001_dedupe_and_timestamptz.js` " +
            "from pern_stack/, then restart the server."
        );
    }
    return schemaReady;
}

// Runs the Python sync script, which fetches readings from Dexcom and
// POSTs them to /insert-24h-glucose.
export async function runDexcomSync(minutes = MAX_MINUTES) {
    const { stdout, stderr } = await execFileAsync(
        "python3",
        [SCRIPT_PATH, String(minutes)],
        { timeout: 60_000 }
    );
    const warnings = stderr
        .split("\n")
        .filter((line) => line.trim() && !/NotOpenSSLWarning|warnings\.warn/.test(line));
    if (warnings.length) console.warn("⚠️ Python stderr:", warnings.join("\n"));
    console.log("✅ Dexcom sync:", stdout.trim());
}

// Syncs from Dexcom only if the newest stored reading is older than 5 minutes,
// and only fetches as far back as needed. Concurrent callers share one sync.
export async function syncIfStale() {
    if (!schemaReady) {
        const error = new Error("Database migration needed (see server log)");
        error.code = "MIGRATION_NEEDED";
        throw error;
    }
    if (inFlight) return inFlight;

    inFlight = (async () => {
        const [{ age_seconds }] = await sql`
            SELECT EXTRACT(EPOCH FROM NOW() - MAX(timestamp))::float AS age_seconds
            FROM glucose_readings
        `;

        if (age_seconds !== null && age_seconds < FRESH_SECONDS) {
            return { synced: false, reason: "fresh" };
        }

        const minutes =
            age_seconds === null
                ? MAX_MINUTES
                : Math.min(MAX_MINUTES, Math.max(10, Math.ceil(age_seconds / 60) + 5));

        await runDexcomSync(minutes);
        return { synced: true, minutes };
    })();

    try {
        return await inFlight;
    } finally {
        inFlight = null;
    }
}
