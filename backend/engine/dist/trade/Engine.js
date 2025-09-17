"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Engine = exports.BASE_CURRENCY = void 0;
const fromApi_1 = require("../types/fromApi");
const toApi_1 = require("../types/toApi");
const Orderbook_1 = require("./Orderbook");
const index_1 = require("../types/index");
const RedisManager_1 = require("../RedisManager");
const fs_1 = __importDefault(require("fs"));
exports.BASE_CURRENCY = "INR";
class Engine {
    constructor() {
        this.orderbooks = [];
        this.balances = new Map();
        this.markets_24hr = new Map();
        this.users = new Map();
        let snapshot = null;
        try {
            snapshot = fs_1.default.readFileSync("./snapshot.json");
            snapshot = JSON.parse(snapshot.toString());
            this.orderbooks = snapshot.orderbooks.map((o) => new Orderbook_1.Orderbook(o.baseAsset, o.bids, o.asks, o.lastTradeId, o.currentPrice));
            this.balances = new Map(snapshot.balances);
            this.users = new Map(snapshot.users);
            this.markets_24hr = new Map(snapshot.markets_24hr);
        }
        catch (e) {
            this.orderbooks = [new Orderbook_1.Orderbook("TATA", [], [], 0, 0)];
            this.setBaseBalances();
        }
        setInterval(() => {
            this.saveSnapshot();
        }, 1000 * 3);
    }
    saveSnapshot() {
        let snapshotSnapshot = {
            orderbooks: this.orderbooks.map(o => o.getSnapshot()),
            balances: Array.from(this.balances.entries()),
            users: Array.from(this.users.entries()).map(([username, user]) => [username, user]),
            markets_24hr: Array.from(this.markets_24hr.entries()).map(([symbol, trade24h]) => {
                var _a;
                return [
                    symbol,
                    { trades: (_a = trade24h === null || trade24h === void 0 ? void 0 : trade24h.trades) !== null && _a !== void 0 ? _a : [] }
                ];
            })
        };
        fs_1.default.writeFileSync("./snapshot.json", JSON.stringify(snapshotSnapshot));
    }
    setBaseBalances() {
        this.balances.set("101", {
            [exports.BASE_CURRENCY]: {
                available: 10000000,
                locked: 0
            },
            "TATA": {
                available: 10000000,
                locked: 0
            }
        });
        this.balances.set("102", {
            [exports.BASE_CURRENCY]: {
                available: 10000000,
                locked: 0
            },
            "TATA": {
                available: 10000000,
                locked: 0
            }
        });
        this.balances.set("105", {
            [exports.BASE_CURRENCY]: {
                available: 10000000,
                locked: 0
            },
            "TATA": {
                available: 10000000,
                locked: 0
            }
        });
    }
    checkAndLockFunds(baseAsset, quoteAsset, side, userId, price, quantity) {
        var _a;
        if (side === "buy") {
            let UserBalance = this.balances.get(userId);
            if (!UserBalance || (((_a = UserBalance === null || UserBalance === void 0 ? void 0 : UserBalance[quoteAsset]) === null || _a === void 0 ? void 0 : _a.available) || -1) < Number(quantity) * Number(price)) {
                throw new Error("Insufficient funds");
            }
            UserBalance[quoteAsset].available = UserBalance[quoteAsset].available - (Number(quantity) * Number(price));
            UserBalance[quoteAsset].locked = UserBalance[quoteAsset].locked + (Number(quantity) * Number(price));
        }
        else {
            let UserBalance = this.balances.get(userId);
            if (!UserBalance || ((UserBalance === null || UserBalance === void 0 ? void 0 : UserBalance[baseAsset].available) || -1) < Number(quantity)) {
                throw new Error("Insufficient funds");
            }
            UserBalance[baseAsset].available = UserBalance[baseAsset].available - (Number(quantity));
            UserBalance[baseAsset].locked = UserBalance[baseAsset].locked + (Number(quantity));
        }
    }
    updateBalance(userId, baseAsset, quoteAsset, side, fills, executedQty) {
        if (side === "buy") {
            fills.forEach(fill => {
                var _a, _b, _c, _d;
                // Update quote asset balance
                //@ts-ignore
                this.balances.get(fill.otherUserId)[quoteAsset].available = ((_a = this.balances.get(fill.otherUserId)) === null || _a === void 0 ? void 0 : _a[quoteAsset].available) + (fill.qty * fill.price);
                //@ts-ignore
                this.balances.get(userId)[quoteAsset].locked = ((_b = this.balances.get(userId)) === null || _b === void 0 ? void 0 : _b[quoteAsset].locked) - (fill.qty * fill.price);
                // Update base asset balance
                //@ts-ignore
                this.balances.get(fill.otherUserId)[baseAsset].locked = ((_c = this.balances.get(fill.otherUserId)) === null || _c === void 0 ? void 0 : _c[baseAsset].locked) - fill.qty;
                //@ts-ignore
                this.balances.get(userId)[baseAsset].available = ((_d = this.balances.get(userId)) === null || _d === void 0 ? void 0 : _d[baseAsset].available) + fill.qty;
            });
        }
        else {
            fills.forEach(fill => {
                var _a, _b, _c, _d;
                // Update quote asset balance
                //@ts-ignore
                this.balances.get(fill.otherUserId)[quoteAsset].locked = ((_a = this.balances.get(fill.otherUserId)) === null || _a === void 0 ? void 0 : _a[quoteAsset].locked) - (fill.qty * fill.price);
                //@ts-ignore
                this.balances.get(userId)[quoteAsset].available = ((_b = this.balances.get(userId)) === null || _b === void 0 ? void 0 : _b[quoteAsset].available) + (fill.qty * fill.price);
                // Update base asset balance
                //@ts-ignore
                this.balances.get(fill.otherUserId)[baseAsset].available = ((_c = this.balances.get(fill.otherUserId)) === null || _c === void 0 ? void 0 : _c[baseAsset].available) + fill.qty;
                //@ts-ignore
                this.balances.get(userId)[baseAsset].locked = ((_d = this.balances.get(userId)) === null || _d === void 0 ? void 0 : _d[baseAsset].locked) - (fill.qty);
            });
        }
    }
    createDbTrades(fills, market, side, userId) {
        fills.forEach(fill => {
            RedisManager_1.RedisManager.getInstance().pushMessage({
                type: index_1.TRADE_ADDED,
                data: {
                    market: market,
                    id: fill.tradeId.toString(),
                    isBuyerMaker: (side === "buy"), // TODO: Is this right?
                    price: fill.price,
                    quantity: fill.qty.toString(),
                    quoteQuantity: (fill.qty * Number(fill.price)).toString(),
                    timestamp: Number(fill.time),
                }
            });
        });
    }
    publishWsKlines(fills, userId, market) {
        // Aggregate fills into OHLCV
        if (fills.length === 0)
            return;
        const open = fills[0].price;
        const close = fills[fills.length - 1].price;
        const high = Math.max(...fills.map(f => parseFloat(f.price)));
        const low = Math.min(...fills.map(f => parseFloat(f.price)));
        const baseVolume = fills.reduce((sum, f) => sum + Number(f.qty), 0);
        const quoteVolume = fills.reduce((sum, f) => sum + (f.qty ? Number(f.qty) : Number(f.price) * Number(f.qty)), 0);
        RedisManager_1.RedisManager.getInstance().publishMessage(`klines@${market}`, {
            stream: `klines@${market}`,
            data: {
                e: "klines",
                s: market,
                id: Number(userId),
                o: open.toString(), // open
                c: close.toString(), // close
                h: high.toString(), // high
                l: low.toString(), // low
                v: baseVolume.toString(), // base asset volume
                V: quoteVolume.toString(),
                T: Date.now().toString(), // close time
            }
        });
    }
    get24hTicker(market) {
        let window = this.markets_24hr.get(market);
        if (!window || window.trades.length === 0)
            return null;
        let trades = window.trades;
        let first = trades[0];
        let last = trades[trades.length - 1];
        // extract price/qty arrays
        let prices = trades.map(t => t.p);
        let qtys = trades.map(t => t.qty);
        let high = Math.max(...prices);
        let low = Math.min(...prices);
        let volume = qtys.reduce((a, b) => a + b, 0);
        let quoteVolume = trades.reduce((a, t) => a + t.p * t.qty, 0);
        let priceChange = last.p - first.p;
        let priceChangePercent = (priceChange / first.p) * 100;
        return {
            firstPrice: first.p.toString(),
            high: high.toString(),
            lastPrice: last.p.toString(),
            low: low.toString(),
            priceChange: priceChange.toString(),
            priceChangePercent: priceChangePercent.toString(),
            quoteVolume: quoteVolume.toString(),
            symbol: market,
            volume: volume.toString(),
        };
    }
    publishWs24hrTrades(fills, userId, market) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        let window = this.markets_24hr.get(market);
        if (!window) {
            window = { trades: [] };
            this.markets_24hr.set(market, window);
        }
        fills.forEach(f => {
            window.trades.push({
                p: parseFloat(f.price),
                qty: f.qty,
                t: Number(f.time),
            });
        });
        const cutoff = Date.now() - (24 * 60 * 60 * 1000);
        window.trades = window.trades.filter(trade => trade.t >= cutoff);
        this.markets_24hr.set(market, window);
        let updated_24hTrade = this.get24hTicker(market);
        RedisManager_1.RedisManager.getInstance().publishMessage(`trade24hr@${market}`, {
            stream: `trade24hr@${market}`,
            data: {
                e: "trade24hr",
                l: (_a = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.lastPrice) !== null && _a !== void 0 ? _a : "0",
                f: (_b = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.firstPrice) !== null && _b !== void 0 ? _b : "0",
                L: (_c = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.low) !== null && _c !== void 0 ? _c : "0",
                H: (_d = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.high) !== null && _d !== void 0 ? _d : "0",
                pc: (_e = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.priceChange) !== null && _e !== void 0 ? _e : "0",
                pcp: (_f = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.priceChangePercent) !== null && _f !== void 0 ? _f : "0",
                s: (_g = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.symbol) !== null && _g !== void 0 ? _g : market,
                v: (_h = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.volume) !== null && _h !== void 0 ? _h : "0",
                V: (_j = updated_24hTrade === null || updated_24hTrade === void 0 ? void 0 : updated_24hTrade.quoteVolume) !== null && _j !== void 0 ? _j : "0"
            }
        });
    }
    publishWsTrades(fills, userId, market) {
        fills.forEach(fill => {
            RedisManager_1.RedisManager.getInstance().publishMessage(`trade@${market}`, {
                stream: `trade@${market}`,
                data: {
                    e: "trade",
                    t: fill.tradeId,
                    m: fill.otherUserId == userId, // TODO: Is this right?
                    p: fill.price,
                    q: fill.qty.toString(),
                    s: market,
                    T: fill.time,
                }
            });
        });
    }
    //we need to send [price , quantity] how the quantity is changed
    publisWsDepthUpdates(fills, price, side, market) {
        const orderbook = this.orderbooks.find(o => o.ticker() === market);
        if (!orderbook) {
            return;
        }
        const depth = orderbook.getDepth();
        if (side === "buy") {
            const fillPrices = [...new Set(fills.map(f => f.price.toString()))]; // unique prices
            const updatedAsks = fillPrices.map(price => {
                const match = depth === null || depth === void 0 ? void 0 : depth.asks.find(x => x[0].toString() === price);
                if (match) {
                    return [match[0], match[1]]; // found in depth
                }
                return [price, "0"]; // not found → qty=0
            });
            const updatedBid = depth === null || depth === void 0 ? void 0 : depth.bids.find(x => x[0] === price);
            console.log("publish ws depth updates");
            RedisManager_1.RedisManager.getInstance().publishMessage(`depth@${market}`, {
                stream: `depth@${market}`,
                data: {
                    a: updatedAsks,
                    b: updatedBid ? [updatedBid] : [],
                    e: "depth"
                }
            });
        }
        if (side === "sell") {
            const fillPrices = [...new Set(fills.map(f => f.price.toString()))]; // unique prices
            const updatedBids = fillPrices.map(price => {
                const match = depth === null || depth === void 0 ? void 0 : depth.bids.find(x => x[0].toString() === price);
                if (match) {
                    return [match[0], match[1]]; // found in depth
                }
                return [price, "0"]; // not found → qty=0
            });
            const updatedAsk = depth === null || depth === void 0 ? void 0 : depth.asks.find(x => x[0] === price);
            console.log("publish ws depth updates");
            RedisManager_1.RedisManager.getInstance().publishMessage(`depth@${market}`, {
                stream: `depth@${market}`,
                data: {
                    a: updatedAsk ? [updatedAsk] : [],
                    b: updatedBids,
                    e: "depth"
                }
            });
        }
    }
    sendUpdatedDepthAt(price, market, order) {
        const orderbook = this.orderbooks.find(o => o.ticker() === market);
        if (!orderbook) {
            return;
        }
        const depth = orderbook.getDepth();
        const updatedBids = depth === null || depth === void 0 ? void 0 : depth.bids.filter(x => x[0] === price);
        const updatedAsks = depth === null || depth === void 0 ? void 0 : depth.asks.filter(x => x[0] === price);
        RedisManager_1.RedisManager.getInstance().publishMessage(`depth@${market}`, {
            stream: `depth@${market}`,
            data: {
                a: updatedAsks.length ? updatedAsks : [],
                b: updatedBids.length ? updatedBids : [],
                e: "depth"
            }
        });
    }
    createOrder(market, price, quantity, side, userId) {
        let orderbook = this.orderbooks.find(o => o.ticker() === market); //take orderbook of specific market
        let baseAsset = market.split("_")[0];
        let quoteAsset = market.split("_")[1];
        if (!orderbook) {
            throw new Error("orderbook not found ");
        }
        const userBalance = this.balances.get(userId);
        if (!userBalance)
            throw new Error("userbalance not found");
        if (!userBalance[baseAsset]) {
            this.balances.get(userId)[baseAsset] = { available: 0, locked: 0 }; // initialize the new market for this user
        }
        this.checkAndLockFunds(baseAsset, quoteAsset, side, userId, price, quantity);
        let order = {
            price: Number(price),
            quantity: Number(quantity),
            orderId: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
            filled: 0,
            side,
            userId
        };
        let { fills, executedQty } = orderbook.addOrder(order);
        console.log(this.orderbooks);
        this.updateBalance(userId, baseAsset, quoteAsset, side, fills, executedQty);
        this.createDbTrades(fills, market, side, userId);
        //this.updateDbOrders(order, executedQty, fills, market);
        this.publishWsKlines(fills, price, market);
        this.publisWsDepthUpdates(fills, price, side, market);
        if (fills.length > 0) {
            this.publishWsTrades(fills, userId, market);
            this.publishWs24hrTrades(fills, userId, market);
        }
        return { executedQty, fills, orderId: order.orderId };
    }
    process({ message, clientId }) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        switch (message.type) {
            case toApi_1.CREATE_ORDER:
                try {
                    const { executedQty, fills, orderId } = this.createOrder(message.data.market, message.data.price, message.data.quantity, message.data.side, message.data.userId);
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "ORDER_PLACED",
                        payload: {
                            orderId,
                            executedQty,
                            fills
                        }
                    });
                }
                catch (e) {
                    console.log(e);
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "ORDER_CANCELLED",
                        payload: {
                            orderId: "",
                            executedQty: 0,
                            remainingQty: 0
                        }
                    });
                }
                break;
            case toApi_1.ON_RAMP:
                let userId = message.data.userId;
                let amount = Number((_b = (_a = message.data) === null || _a === void 0 ? void 0 : _a.amount) !== null && _b !== void 0 ? _b : "0");
                let market = (_d = (_c = message.data) === null || _c === void 0 ? void 0 : _c.market) !== null && _d !== void 0 ? _d : "";
                let qty = (_f = (_e = message.data) === null || _e === void 0 ? void 0 : _e.qty) !== null && _f !== void 0 ? _f : "0";
                let type = message.data.type;
                if (type)
                    this.onRamp_base(userId, qty, market);
                else
                    this.onRamp_quote(userId, amount);
                let data = "";
                if (Number(qty) > 0 && Number(amount) > 0)
                    data = "Deposit Successful";
                else
                    data = "Withdraw Successful";
                RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                    type: "ONRAMP",
                    payload: {
                        message: data
                    }
                });
                break;
            case toApi_1.GET_DEPTH:
                try {
                    let market = message.data.market;
                    let orderbook = this.orderbooks.find(o => o.ticker() === market);
                    if (!orderbook) {
                        throw new Error(" orderbook not found");
                    }
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "DEPTH",
                        payload: orderbook.getDepth()
                    });
                }
                catch (e) {
                    console.log(e);
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "DEPTH",
                        payload: {
                            bids: [],
                            asks: []
                        }
                    });
                }
                break;
            case toApi_1.TRADE24HR:
                try {
                    let data = this.get24hTicker(message.data.market);
                    console.log(data);
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "TRADE24HR",
                        payload: {
                            firstPrice: (_g = data === null || data === void 0 ? void 0 : data.firstPrice) !== null && _g !== void 0 ? _g : '0',
                            high: (_h = data === null || data === void 0 ? void 0 : data.high) !== null && _h !== void 0 ? _h : '0',
                            lastPrice: (_j = data === null || data === void 0 ? void 0 : data.lastPrice) !== null && _j !== void 0 ? _j : '0',
                            low: (_k = data === null || data === void 0 ? void 0 : data.low) !== null && _k !== void 0 ? _k : '0',
                            priceChange: (_l = data === null || data === void 0 ? void 0 : data.priceChange) !== null && _l !== void 0 ? _l : '0',
                            priceChangePercent: (_m = data === null || data === void 0 ? void 0 : data.priceChangePercent) !== null && _m !== void 0 ? _m : '0',
                            quoteVolume: (_o = data === null || data === void 0 ? void 0 : data.quoteVolume) !== null && _o !== void 0 ? _o : '0',
                            symbol: (_p = data === null || data === void 0 ? void 0 : data.symbol) !== null && _p !== void 0 ? _p : '0',
                            volume: (_q = data === null || data === void 0 ? void 0 : data.volume) !== null && _q !== void 0 ? _q : '0',
                        }
                    });
                }
                catch (e) {
                    throw new Error("server down");
                }
                break;
            case fromApi_1.SIGNIN:
                try {
                    const { username, password } = message.data;
                    const id = this.checkAndaddUSER(username, password);
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "LOGIN",
                        payload: {
                            userId: id,
                            username
                        }
                    });
                }
                catch (e) {
                    throw new Error("server down");
                }
                break;
            case fromApi_1.GET_OPEN_ORDERS: {
                try {
                    const { market, userId } = message.data;
                    console.log(market, userId + "get open orders");
                    const openOrderbook = this.orderbooks.find(o => o.ticker() === market);
                    if (!openOrderbook) {
                        throw new Error("No orderbook found");
                    }
                    const openOrders = openOrderbook.getOpenOrders(userId);
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "OPEN_ORDERS",
                        payload: openOrders
                    });
                }
                catch (e) {
                    console.log(e);
                }
                break;
            }
            case toApi_1.CANCEL_ORDER:
                try {
                    const orderId = message.data.orderId;
                    const cancelMarket = message.data.market;
                    const cancelOrderbook = this.orderbooks.find(o => o.ticker() === cancelMarket);
                    const quoteAsset = cancelMarket.split("_")[1];
                    if (!cancelOrderbook) {
                        throw new Error("No orderbook found");
                    }
                    const order = cancelOrderbook.asks.find(o => o.orderId === orderId) || cancelOrderbook.bids.find(o => o.orderId === orderId);
                    if (!order) {
                        console.log("No order found");
                        throw new Error("No order found");
                    }
                    if (order.side === "buy") {
                        const price = cancelOrderbook.cancelBid(order);
                        const leftQuantity = (order.quantity - order.filled) * order.price;
                        //@ts-ignore
                        this.balances.get(order.userId)[exports.BASE_CURRENCY].available += leftQuantity;
                        //@ts-ignore
                        this.balances.get(order.userId)[exports.BASE_CURRENCY].locked -= leftQuantity;
                        if (price) {
                            this.sendUpdatedDepthAt(price.toString(), cancelMarket, order);
                        }
                    }
                    else {
                        const price = cancelOrderbook.cancelAsk(order);
                        const leftQuantity = order.quantity - order.filled;
                        //@ts-ignore
                        this.balances.get(order.userId)[quoteAsset].available += leftQuantity;
                        //@ts-ignore
                        this.balances.get(order.userId)[quoteAsset].locked -= leftQuantity;
                        if (price) {
                            this.sendUpdatedDepthAt(price.toString(), cancelMarket, order);
                        }
                    }
                    RedisManager_1.RedisManager.getInstance().sendToApi(clientId, {
                        type: "ORDER_CANCELLED",
                        payload: {
                            orderId,
                            executedQty: 0,
                            remainingQty: 0
                        }
                    });
                }
                catch (e) {
                    console.log("Error hwile cancelling order");
                    console.log(e);
                }
                break;
        }
    }
    checkAndaddUSER(username, password) {
        const exsisting = this.users.get(username);
        if (exsisting) {
            if (exsisting.password === password)
                return exsisting.userId;
            else
                return "-1";
        }
        else {
            //new user
            let id = this.users.size;
            let userId = id.toString();
            this.users.set(username, {
                password,
                userId
            });
            //new balance for this user
            this.balances.set(userId, {
                [exports.BASE_CURRENCY]: {
                    available: 0,
                    locked: 0
                }
            });
            return userId;
        }
    }
    onRamp_quote(userId, amount) {
        const userBalance = this.balances.get(userId);
        if (!userBalance || ((userBalance[exports.BASE_CURRENCY].available + amount) < 0))
            throw new Error("no user found");
        userBalance[exports.BASE_CURRENCY].available += amount;
        this.balances.set(userId, userBalance);
    }
    onRamp_base(userId, qty, market) {
        let baseAsset = market.split("_")[0];
        const userBalance = this.balances.get(userId);
        if (!userBalance)
            throw new Error("no user found");
        if (!userBalance[baseAsset]) {
            userBalance[baseAsset] = { available: 0, locked: 0 }; // initialize 
        }
        if (userBalance[baseAsset].available + Number(qty) < 0)
            throw new Error("no user found");
        userBalance[baseAsset].available += Number(qty);
        //add the new market to balances
        this.balances.set(userId, userBalance);
        //add to order book.if,it is new market 
        const orderbook = this.orderbooks.find(o => o.ticker() === market);
        if (!orderbook) {
            this.orderbooks.push(new Orderbook_1.Orderbook(baseAsset, [], [], 0, 0));
            console.log(market + "added to order book");
        }
    }
}
exports.Engine = Engine;
