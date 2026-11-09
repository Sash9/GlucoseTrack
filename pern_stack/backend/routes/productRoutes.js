import express from "express";
import { createProduct, getReading, syncAndGetReading } from "../controllers/productController.js";

const router = express.Router();

router.get("/", getReading);

router.post("/sync", syncAndGetReading);

router.post("/", createProduct);

export default router;
