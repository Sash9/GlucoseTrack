import express from "express";
import { createProduct, getReading } from "../controllers/productController.js";

const router = express.Router();

router.get("/", getReading);

router.post("/", createProduct);

export default router;