import express from "express";
import { json } from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes.js";
import { sql } from "./config/db.js";
import { exec } from "child_process";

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
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;

        console.log("Database initialized successfully");
    } catch (error) {
        console.log("Error initDB", error);
    }
}

initDB().then(() => {
    // 🔥 Run the Python script on startup
    exec("python3 backend/background/glucose_test.py", (error, stdout, stderr) => {
        if (error) {
            console.error("❌ Error running Python script:", error.message);
            return;
        }
        if (stderr) {
            console.warn("⚠️ Python stderr:", stderr);
        }
        console.log("✅ Python stdout:", stdout);
    });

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

    try {
        for (const reading of readings) {
            await sql`
                INSERT INTO glucose_readings (value, trend_description, timestamp)
                VALUES (${reading.value}, ${reading.trend_description}, ${reading.timestamp})
            `;
        }
        console.log(`💾 Inserted ${readings.length} readings into DB.`);
        res.send(`Inserted ${readings.length} glucose readings.`);
    } catch (err) {
        console.error("❌ Failed inserting:", err);
        res.status(500).send("Insert failed.");
    }
});










   

// Note: Server is started above after initDB; avoid starting it twice.