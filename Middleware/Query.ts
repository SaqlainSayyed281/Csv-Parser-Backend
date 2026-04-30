export const queryMiddleware = (req: any, res: any, next: any) => {
  try { 
    // -------------pagination------------------------
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    // ------------sorting------------------
    const SORT_MAP: any = {
      latest: { executedAt: "desc" },
      oldest: { executedAt: "asc" }
    };

    const sortKey = req.query.sort as string;

    const orderBy = SORT_MAP[sortKey] || { createdAt: "desc" };

    // attach
    req.queryOptions = {
      skip,
      take: limit,
      orderBy,
      page,
      limit
    };

    next();

  } catch (err) {
    res.status(500).json({ message: "Query error" });
  }
};