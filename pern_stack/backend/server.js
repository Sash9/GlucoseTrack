import express from "express";
import { json } from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes.js";
import { sql } from "./config/db.js";
import { checkSchema, syncIfStale } from "./services/dexcomSync.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;





app.use(express.json());

app.use((req, res, next) => {
    console.log("✅ Received request:", req.method, req.url);
    console.log("✅ Headers:", req.headers);
    console.log("✅ JSON body:", JSON.stringify(req.body, null, 2));
    next();
});



app.use(cors());

app.use(helmet());

app.use(morgan("dev"));

app.use("/api/products", productRoutes);

async function initDB() {
    try {
        await sql`
            CREATE TABLE IF NOT EXISTS glucose_readings (
            id SERIAL PRIMARY KEY,
            value INTEGER NOT NULL,
            trend_description TEXT NOT NULL,
            timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        `;

        // Only add the unique index here on a table that's already been migrated;
        // older tables need backend/migrations/001_dedupe_and_timestamptz.js first.
        const [col] = await sql`
            SELECT data_type FROM information_schema.columns
            WHERE table_name = 'glucose_readings' AND column_name = 'timestamp'
        `;
        if (col.data_type === "timestamp with time zone") {
            await sql`
                CREATE UNIQUE INDEX IF NOT EXISTS glucose_readings_timestamp_key
                ON glucose_readings (timestamp)
            `;
        }

        console.log("Database initialized successfully");
    } catch (error) {
        console.log("Error initDB", error);
    }
}

initDB().then(async () => {
    // Dexcom sync is disabled until the table has timezone-aware, unique timestamps
    const schemaReady = await checkSchema().catch((error) => {
        console.error("❌ Schema check failed:", error.message);
        return false;
    });

    // Catch up on readings missed since the last sync (up to 24 hours)
    if (schemaReady) {
        syncIfStale().catch((error) => console.error("❌ Startup Dexcom sync failed:", error.message));
    }

    // Start the server
    app.listen(PORT, () => {
        console.log("🟢 Server is running on port " + PORT);
    });
});


// Endpoint to insert glucose readings into PostgreSQL
// app.post("/insert-glucose", async (req, res) => {
//     console.log("🔥 HIT /insert-glucose route");
//     console.log("📦 FULL BODY RECEIVED:", JSON.stringify(req.body, null, 2));

//     const value = req.body?.value;
//     const trend_description = req.body?.trend_description;

//     console.log(`✅ Parsed glucose value: ${value}, trend: ${trend_description}`);

//     if (!value || !trend_description) {
//         console.log("🚨 Missing data. Rejecting.");
//         return res.status(400).send("Missing glucose data");
//     }

//     try {
//         await sql`
//             INSERT INTO glucose_readings (value, trend_description)
//             VALUES (${value}, ${trend_description})
//         `;
//         console.log("💾 Successfully inserted into PostgreSQL!");
//         res.status(200).send("Inserted glucose data into DB.");
//     } catch (error) {
//         console.error("❌ Insert failed:", error);
//         res.status(500).send("Insert failed.");
//     }
// });

app.post("/insert-24h-glucose", async (req, res) => {
    const readings = req.body;

    if (!Array.isArray(readings)) {
        return res.status(400).send("Expected an array of readings.");
    }

    if (readings.length === 0) {
        return res.send("Inserted 0 new glucose readings (0 already stored).");
    }

    try {
        // One round trip; readings that are already stored are skipped
        const results = await sql.transaction(
            readings.map((reading) => sql`
                INSERT INTO glucose_readings (value, trend_description, timestamp)
                VALUES (${reading.value}, ${reading.trend_description}, ${reading.timestamp})
                ON CONFLICT DO NOTHING
                RETURNING id
            `)
        );
        const inserted = results.filter((rows) => rows.length > 0).length;
        const skipped = readings.length - inserted;
        console.log(`💾 Inserted ${inserted} new readings into DB (${skipped} already stored).`);
        res.send(`Inserted ${inserted} new glucose readings (${skipped} already stored).`);
    } catch (err) {
        console.error("❌ Failed inserting:", err);
        res.status(500).send("Insert failed.");
    }
});










   

// Note: Server is started above after initDB; avoid starting it twice.