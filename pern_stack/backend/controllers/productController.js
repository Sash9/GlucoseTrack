import {sql} from "../config/db.js";
import { syncIfStale } from "../services/dexcomSync.js";

const getLatestReading = () => sql`
    SELECT * FROM glucose_readings
    ORDER BY timestamp DESC
    LIMIT 1
`;

export const getReading = async (req, res) => {
    try {
        const results = await getLatestReading();
        res.status(200).json({ success: true, data: results });
    } catch (error) {
        console.error("❌ getReading failed:", error);
        res.status(500).json({ success: false, message: "Failed to load glucose reading" });
    }
};

// Pulls new readings from Dexcom (only if the newest stored one is over
// 5 minutes old), then returns the latest reading. If Dexcom can't be
// reached, still returns the latest stored reading along with syncError.
export const syncAndGetReading = async (req, res) => {
    let sync;
    let syncError = null;
    try {
        sync = await syncIfStale();
    } catch (error) {
        console.error("❌ Dexcom sync failed:", error.message);
        syncError = error.code === "MIGRATION_NEEDED"
            ? "Syncing is off until the database migration is run (see the backend log)"
            : "Couldn't get new readings from Dexcom";
    }

    try {
        const results = await getLatestReading();
        res.status(200).json({
            success: true,
            data: results,
            synced: sync?.synced ?? false,
            syncError,
        });
    } catch (error) {
        console.error("❌ syncAndGetReading failed:", error);
        res.status(500).json({ success: false, message: "Failed to load glucose reading" });
    }
};


export const createProduct = async (req, res) => {};
