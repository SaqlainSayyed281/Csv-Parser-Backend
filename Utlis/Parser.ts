import { TradeSchema } from "../ZodSchema/TradeSchema";

type Trade = {
  symbol: string;
  side: "BUY" | "SELL";
  quantity: number;
  price: number;
  totalAmount: number;
  currency: string;
  executedAt: string;
  broker: "zerodha" | "ibkr";
  rawData: any;
};

type ParseResult = {
  broker: "zerodha" | "ibkr" | "unknown";
  summary: {
    total: number;
    valid: number;
    skipped: number;
  };
  trades: Trade[];
  errors: { row: number; reason: string }[];
};

function normalizeDate(dateStr: string): string {
  if (!dateStr) return new Date().toISOString(); // 🔥 fallback

  if (dateStr.includes("-") && dateStr.split("-")[0].length === 2) {
    const [dd, mm, yyyy] = dateStr.split("-");
    const d = new Date(`${yyyy}-${mm}-${dd}`);
    if (isNaN(d.getTime())) return new Date().toISOString();
    return d.toISOString();
  }

  if (dateStr.includes("/")) {
    const [mm, dd, yyyy] = dateStr.split("/");
    const d = new Date(`${yyyy}-${mm}-${dd}`);
    if (isNaN(d.getTime())) return new Date().toISOString();
    return d.toISOString();
  }

  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}

export function parseTrades(rows: any[]): ParseResult {
  if (!rows.length) {
    return {
      broker: "unknown",
      summary: { total: 0, valid: 0, skipped: 0 },
      trades: [],
      errors: []
    };
  }

  const broker: "zerodha" | "ibkr" =
    rows[0].broker?.toLowerCase() === "ibkr" ? "ibkr" : "zerodha";

  const trades: Trade[] = [];
  const errors: { row: number; reason: string }[] = [];

  rows.forEach((row, i) => {
    try {
      let trade: Trade;

      if (broker === "zerodha") {
        const quantity = Number(row.quantity);
        const price = Number(row.price);

        if (quantity <= 0) throw new Error("Invalid quantity");
        if (price <= 0) throw new Error("Invalid price");

        // 🔥 FINAL DATE FIX (multi source + fallback)
        const dateValue =
          row.executedAt ||
          row.trade_date ||
          row["trade_date"] ||
          row["executed_at"];

        const executedAt = normalizeDate(
          dateValue || new Date().toISOString()
        );

        const side =
          (row.side || row.trade_type)?.toUpperCase() === "BUY"
            ? "BUY"
            : "SELL";

        const totalAmount =
          row.totalAmount !== undefined
            ? Number(row.totalAmount)
            : quantity * price;

        trade = {
          symbol: row.symbol,
          side,
          quantity,
          price,
          totalAmount,
          currency: row.currency || "INR",
          executedAt,
          broker: "zerodha",
          rawData: row
        };
      } else {
        const quantity = Number(row.Quantity);
        const price = Number(row.TradePrice);

        if (quantity <= 0) throw new Error("Invalid quantity");
        if (price <= 0) throw new Error("Invalid price");

        const executedAt = normalizeDate(
          row.DateTime || new Date().toISOString()
        );

        const side = row["Buy/Sell"] === "BOT" ? "BUY" : "SELL";

        const totalAmount =
          side === "SELL" ? -(quantity * price) : quantity * price;

        trade = {
          symbol: row.Symbol?.replace(/\./g, "/"),
          side,
          quantity,
          price,
          totalAmount,
          currency: row.Currency || "UNKNOWN",
          executedAt,
          broker: "ibkr",
          rawData: row
        };
      }

      const result = TradeSchema.safeParse(trade);

      if (!result.success) {
        throw new Error(result.error.issues[0].message);
      }

      trades.push(trade);

    } catch (e: any) {
      errors.push({
        row: i + 1,
        reason: e.message
      });
    }
  });

  return {
    broker,
    summary: {
      total: rows.length,
      valid: trades.length,
      skipped: errors.length
    },
    trades,
    errors
  };
}