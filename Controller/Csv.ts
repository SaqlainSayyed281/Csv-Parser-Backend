import { parseCSV } from "../Utlis/CsvFunction";
import { parseTrades } from "../Utlis/Parser";
import {prisma} from "../Config/prisma"

export const CsvApi = async (req: any, res: any) => {
  try {
    // 1️⃣ ------File check---------------
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "CSV file required"
      });
    }

    console.log(" File received:", req.file.originalname);

    // 2️⃣ ----------Buffe string----------
    const csvText = req.file.buffer.toString("utf-8");
    console.log(" CSV preview:", csvText.slice(0, 100));

    // 3️⃣ ------CSV → rows------------
    const rows = parseCSV(csvText);
    console.log(" Parsed rows:", rows.length);

    // 4️⃣ ------rows → trades----------
    const result = parseTrades(rows);

    const { trades, errors, broker, summary } = result;

    console.log(" Trades:", trades.length);
    console.log(" Errors:", errors.length);

    // 5️⃣ -------DB save (safe)------------
    if (trades.length > 0) {
      await prisma.trade.createMany({
        data: trades,
        skipDuplicates: true
      });
    }

    // 6️⃣ Response (clean + strong)
    return res.status(200).json({
      success: true,
      broker,
      message: `Processed ${summary.total} rows → ${summary.valid} saved, ${summary.skipped} failed`,
      summary,
      errors

    });

  } catch (err: any) {
    console.log("🔥 Controller Error:", err);

    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error"
    });
  }
};


export const GetAllTrades = async (req: any, res: any) => {
  try {
    const { skip, take, orderBy, page, limit } = req.queryOptions;

    // --------total count------------
    const total = await prisma.trade.count();

    // -------fetch trades---------
    const trades = await prisma.trade.findMany({
      skip,
      take,
      orderBy
    });

    // ---------clean response mapping----------
    const formattedTrades = trades.map((trade: any) => ({
      symbol: trade.symbol,
      side: trade.side,
      quantity: trade.quantity,
      price: trade.price,
      totalAmount: trade.totalAmount,
      currency: trade.currency,
      executedAt: trade.executedAt,
      broker: trade.broker
    }));

    return res.status(200).json({
      success: true,

      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },

      trades: formattedTrades
    });

  } catch (err: any) {
    console.error("❌ Get Trades Error:", err.message);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};