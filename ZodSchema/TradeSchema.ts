import { z } from "zod";

export const TradeSchema = z.object({
  symbol: z.string(),
  side: z.enum(["BUY", "SELL"]),
  quantity: z.number().positive(),
  price: z.number().positive(),
  totalAmount: z.number(),
  currency: z.string(),
  executedAt: z.string(),
  broker: z.string(),
  rawData: z.any()
});