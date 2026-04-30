import dotenv from  "dotenv"
dotenv.config()

console.log("ENV CHECK:", process.env.DATABASE_URL);

import express from  "express"
import { prisma } from "./Config/prisma"
import csvRoutes from "./Routes/CsvRoutes"


const app = express()

app.use(express.json())

app.use("/api/csv" , csvRoutes)



const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await prisma.$connect()
             
    app.listen(PORT, () => {
      console.log(`🚀 Csv-Parser running on port ${PORT}`);
    });
  } catch (err:any) {
    console.error("❌ Server startup failed:", err.message);
    process.exit(1);
  }
};

startServer();


