"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.klineRouter = exports.pgClient = void 0;
const pg_1 = require("pg");
const express_1 = require("express");
exports.pgClient = new pg_1.Client({
    user: 'your_user',
    host: 'localhost',
    database: 'my_database',
    password: 'your_password',
    port: 5432,
});
exports.pgClient.connect();
exports.klineRouter = (0, express_1.Router)();
exports.klineRouter.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { symbol } = req.query;
    // right now only 1m supported
    const intervalMs = 60 * 1000;
    let query = `
        SELECT * FROM klines_1m 
        WHERE market = $1
        ORDER BY bucket ASC
    `;
    try {
        const result = yield exports.pgClient.query(query, [symbol]);
        res.json(result.rows.map(x => ({
            open: x.open,
            close: x.close,
            start: x.bucket, // start of candle
            end: new Date(x.bucket).getTime() + intervalMs, // end of candle
            high: x.high,
            low: x.low,
            volume: x.volume,
        })));
    }
    catch (err) {
        console.log(err);
        res.status(500).send(err);
    }
}));
