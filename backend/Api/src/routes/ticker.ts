import { Router } from "express";
import { pgClient } from "./kline";
export const tickerRouter = Router();


tickerRouter.get("/", async (req, res) => {
    try {
        const query = `
            SELECT DISTINCT ON (market) *
            FROM markets
            ORDER BY market, trade_time DESC;
        `;

        const result = await pgClient.query(query);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "internal server error" });
    }
});

