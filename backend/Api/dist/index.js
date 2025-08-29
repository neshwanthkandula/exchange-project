"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const order_1 = require("./routes/order");
const depth_1 = require("./routes/depth");
const trade_1 = require("./routes/trade");
const kline_1 = require("./routes/kline");
const ticker_1 = require("./routes/ticker");
const market24hr_1 = require("./routes/market24hr");
const signin_1 = require("./routes/signin");
const onramp_1 = require("./routes/onramp");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    next();
});
app.get("/", (req, res) => {
    res.json({
        messsage: "home"
    });
});
app.use("/api/v1/trade24hr", market24hr_1.market24hrRouter);
app.use("/api/v1/order", order_1.orderRouter);
app.use("/api/v1/depth", depth_1.depthRouter);
app.use("/api/v1/trade", trade_1.tradeRouter); //trade history we should hit db
app.use("/api/v1/tickers", ticker_1.tickerRouter); //we hit db
app.use("api/v1/trade24hr", market24hr_1.market24hrRouter);
app.use("/api/v1/klines", kline_1.klineRouter);
app.use("/api/v1/signin", signin_1.SigninRouter);
app.use("/api/v1/onramp", onramp_1.onRampRouter);
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
