const { parse } = require("csv-parse/sync");
 
export function parseCSV(csvText: string): Record<string, string>[] {
  console.log("📥 Received CSV text length:", csvText?.length);

  if (!csvText || csvText.trim() === "") {
    console.log("⚠️ Empty CSV received");
    return [];
  }

  try {
    const records: Record<string, string>[] = parse(csvText, {
      columns: (header: string[]) => {
        const normalized = header.map((h) => h.trim().toLowerCase());
        console.log("🧾 Headers:", normalized);
        return normalized;
      },
      skip_empty_lines: true,
      trim: true,
    });

    console.log("📊 Total rows parsed:", records.length);

    
    console.log(" Sample rows:", records.slice(0, 2));

    return records;
  } catch (err: any) {
    console.error(" CSV parsing failed:", err.message);
    throw new Error("Invalid CSV format");
  }
}