# Multi-Broker Trade Data Processing System (Zerodha & IBKR)

Designed to handle real-world financial CSV data, this system auto-detects broker formats (Zerodha, IBKR), normalizes inconsistent fields, validates trades using Zod, and ensures reliable ingestion with detailed error reporting.
----

## ⚙️ Request Handling & Middleware Layer

### 📁 File Upload Middleware (Multer)
Multer is used to handle CSV file uploads.
- Uses **memory storage** (no disk writes → faster processing)  
- File size limited to **5 MB**  
- Applied at the **route level**  

#### Flow
1. `/csv-upload` route uses `csvUpload` middleware  
2. File is stored in memory (`req.file.buffer`)  
3. Passed to `CsvApi` controller  
4. Buffer is converted to string and parsed  
5. Data is validated and stored in DB  

#### Why this approach?
Avoids disk I/O and improves performance since files are processed immediately.

---

### 📊 Query Middleware (Pagination & Sorting)

A custom middleware is used to handle pagination and sorting for fetching trades.
- Parses `page`, `limit`, and sorting parameters  
- Converts them into `skip`, `take`, and `orderBy`  
- Keeps controller logic clean and reusable  

#### Usage

```ts
router.get("/all-trade", queryMiddleware, GetAllTrades);
----


## 🗄️ Database & ORM (PostgreSQL + Prisma)

The system uses **PostgreSQL** with **Prisma ORM** to store and manage trade data in a structured and reliable way.
- Provides consistent and scalable data storage  
- Enables type-safe and clean database queries through Prisma  
- Uses bulk insertion (`createMany`) for better performance  
- Stores `rawData` for debugging and traceability  

This setup ensures an efficient, maintainable, and production-ready database layer.



### 📊 CSV Processing (CsvApi)

The `CsvApi` handles the complete CSV processing workflow, including file upload, parsing, validation, and database storage. It uses two utility functions to keep the logic modular: `parseCSV` (CsvFunction.ts), which converts raw CSV text into structured rows and normalizes headers, and `parseTrades` (Parser.ts), which processes rows based on broker format, normalizes fields like date and symbol, validates data using Zod, and separates valid trades from errors.
In the controller flow, the API first receives the CSV file via Multer (`req.file`), converts the file buffer into a string, and then calls `parseCSV` to generate structured rows. These rows are passed to `parseTrades` for processing and validation. After validation, only the valid trades are stored in the database using Prisma, while invalid rows are skipped and captured with error details.
Broker type is automatically detected based on CSV headers (e.g., `isin` for Zerodha, `tradeId` for IBKR). Validation ensures fields like quantity, price, and date are correct, and all dates are normalized into a consistent ISO format before storage.
Overall flow: CSV File → Multer → parseCSV → parseTrades → Database → Response.
The API returns a summary including total rows processed, valid trades, and skipped entries.
Key features include automatic broker detection (Zerodha / IBKR), data normalization (dates, symbols, currency), schema validation using Zod, error tracking for invalid rows, and efficient bulk insertion using Prisma.



### 📋 Get All Trades API

The `GetAllTrades` API is used to fetch stored trade records from the database and present them in a table-friendly format. This API was implemented as an additional enhancement to improve data retrieval and usability. It returns a flat structure where each trade is represented as a single row with fields like symbol, side, quantity, price, totalAmount, currency, executedAt, and broker, making it directly usable for UI table rendering.
The API supports pagination through `page` and `limit` parameters and allows sorting based on trade execution time, ensuring efficient handling of large datasets. A custom query middleware is used to process these parameters and convert them into database-friendly options, keeping the controller logic clean and maintainable.
Overall, this API focuses on delivering a clean, lightweight, and structured response suitable for displaying trade data in a tabular format without requiring additional transformation.


### 📄 API Documentation

Sample API requests and responses are documented using Postman screenshots, available in the `/docs` folder.


 ### ✅ Conclusion
This assignment demonstrates a structured approach to processing broker CSV data, covering parsing, validation, and database integration. The implementation focuses on clean separation of concerns, efficient data handling, and handling real-world edge cases, while meeting the given requirements in a clear and maintainable way.