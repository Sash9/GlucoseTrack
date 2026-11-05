import {sql} from "../config/db.js";

export const getReading = async (req, res) => {
    try {
        const results = await sql`
            SELECT * FROM glucose_readings 
            ORDER BY timestamp DESC 
            LIMIT 1
        `;
        
        console.log("fetched readings", results);
        res.status(200).json({success:true, data: results})

    } catch (error) {
        
    }
};


export const createProduct = async (req, res) => {};