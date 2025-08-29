import { Client } from 'pg';
import { Router } from "express";

export const pgClient = new Client({
    user: 'your_user',
    host: 'localhost',
    database: 'my_database',
    password: 'your_password',
    port: 5432,
});
pgClient.connect();

export const klineRouter = Router();

klineRouter.get("/", async (req, res) => {
    const { symbol } = req.query;

    // right now only 1m supported
    const intervalMs = 60 * 1000;

    let query = `
        SELECT * FROM klines_1m 
        WHERE market = $1
        ORDER BY bucket ASC
    `;

    try {

        const result = await pgClient.query(query, [symbol]);

        res.json(result.rows.map(x => ({
            open: x.open,
            close: x.close,
            start: x.bucket,                     // start of candle
            end: new Date(x.bucket).getTime() + intervalMs, // end of candle
            high: x.high,
            low: x.low,
            volume: x.volume,
        })));
    } catch (err) {
        console.log(err);
        res.status(500).send(err);
    }
});
