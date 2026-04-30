import express from "express";
import { csvUpload } from "../Middleware/Multer";
import { queryMiddleware } from "../Middleware/Query";  
import { CsvApi , GetAllTrades } from "../Controller/Csv";

const router = express.Router();

router.post("/upload", csvUpload, CsvApi);
router.get("/all-trade" ,  queryMiddleware,GetAllTrades)

export default router;