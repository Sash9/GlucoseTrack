// One-time database cleanup. Run from pern_stack/:
//   node backend/migrations/001_dedupe_and_timestamptz.js
//
// 1. Deletes duplicate readings (same timestamp), keeping the oldest row of each.
// 2. Converts `timestamp` from TIMESTAMP (local time, no zone) to TIMESTAMPTZ.
//    Existing values were stored as local time on the machine that ran the
//    Dexcom sync, so they're interpreted in SOURCE_TZ (default America/Chicago).
// 3. Adds a unique index on `timestamp` so the same reading can't be stored twice.
//
// Safe to re-run: each step is skipped if it's already done.

import { sql } from "../config/db.js";

const SOURCE_TZ = process.env.SOURCE_TZ || "America/Chicago";

const [col] = await sql`
    SELECT data_type FROM information_schema.columns
    WHERE table_name = 'glucose_readings' AND column_name = 'timestamp'
`;
if (!col) {
    console.log("No glucose_readings table found; nothing to migrate.");
    process.exit(0);
}

const [before] = await sql`
    SELECT COUNT(*)::int AS rows,
           (COUNT(*) - COUNT(DISTINCT timestamp))::int AS duplicates
    FROM glucose_readings
`;
console.log(`Before: ${before.rows} rows, ${before.duplicates} duplicates, column type: ${col.data_type}`);

const steps = [
    sql`DELETE FROM glucose_readings a
        USING glucose_readings b
        WHERE a.timestamp = b.timestamp AND a.id > b.id`,
];
if (col.data_type === "timestamp without time zone") {
    // ALTER TABLE can't take bind parameters, so the zone name is written into
    // the statement. Only accept names Postgres itself recognises.
    const [known] = await sql`SELECT 1 FROM pg_timezone_names WHERE name = ${SOURCE_TZ}`;
    if (!known) {
        console.error(`❌ Unknown time zone "${SOURCE_TZ}". Set SOURCE_TZ to a name like America/Chicago.`);
        process.exit(1);
    }
    console.log(`Converting timestamps to TIMESTAMPTZ, reading existing values as ${SOURCE_TZ} time`);
    steps.push(sql`
        ALTER TABLE glucose_readings
        ALTER COLUMN timestamp TYPE TIMESTAMPTZ
        USING timestamp AT TIME ZONE ${sql.unsafe(`'${SOURCE_TZ}'`)}
    `);
}
steps.push(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS glucose_readings_timestamp_key
    ON glucose_readings (timestamp)
`);

await sql.transaction(steps);

const [after] = await sql`
    SELECT COUNT(*)::int AS rows,
           (COUNT(*) - COUNT(DISTINCT timestamp))::int AS duplicates,
           MAX(timestamp) AS newest
    FROM glucose_readings
`;
console.log(`After:  ${after.rows} rows, ${after.duplicates} duplicates, newest reading ${new Date(after.newest).toLocaleString()}`);
console.log("✅ Migration complete");
