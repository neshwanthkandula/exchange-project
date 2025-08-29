import { Router } from "express";
import { pgClient } from "./kline";  // assuming you exported pgClient from kline.ts

export const tradeRouter = Router();

tradeRouter.get("/", async (req, res) => {
    try {
        const { symbol } = req.query;

        if (!symbol) {
            return res.status(400).json({ error: "market is required" });
        }

        const q = `
            SELECT * 
            FROM markets 
            WHERE market = $1 
            ORDER BY trade_time DESC
            LIMIT 100
        `;

        const trades = await pgClient.query(q, [symbol]);

        res.json(trades.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "internal server error" });
    }
});
