import express from "express";
import cors from "cors";
import { orderRouter } from "./routes/order";
import { depthRouter } from "./routes/depth";
import { tradeRouter } from "./routes/trade";
import { klineRouter } from "./routes/kline";
import { tickerRouter } from "./routes/ticker";
import { market24hrRouter } from "./routes/market24hr"
import { SigninRouter } from "./routes/signin";
import { onRampRouter } from "./routes/onramp";

const app = express();
app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

app.get("/", (req,res)=>{
    res.json({
        messsage : "home"
    })
})

app.use("/api/v1/trade24hr" , market24hrRouter);
app.use("/api/v1/order" , orderRouter);
app.use("/api/v1/depth" , depthRouter);
app.use("/api/v1/trade" , tradeRouter); //trade history we should hit db
app.use("/api/v1/tickers",tickerRouter); //we hit db
app.use("api/v1/trade24hr" , market24hrRouter);
app.use("/api/v1/klines" ,klineRouter);
app.use("/api/v1/signin" , SigninRouter);
app.use("/api/v1/onramp" , onRampRouter);

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
