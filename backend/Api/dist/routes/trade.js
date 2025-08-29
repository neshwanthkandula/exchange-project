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
exports.tradeRouter = void 0;
const express_1 = require("express");
const kline_1 = require("./kline"); // assuming you exported pgClient from kline.ts
exports.tradeRouter = (0, express_1.Router)();
exports.tradeRouter.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const trades = yield kline_1.pgClient.query(q, [symbol]);
        res.json(trades.rows);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "internal server error" });
    }
}));
