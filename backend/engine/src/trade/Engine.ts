import { GET_OPEN_ORDERS, MessageFromApi, SIGNIN } from "../types/fromApi";
import { CANCEL_ORDER, CREATE_ORDER, GET_DEPTH, ON_RAMP , TRADE24HR } from "../types/toApi";
import { Fill ,Order, Orderbook } from "./Orderbook";
import { ORDER_UPDATE, TRADE_ADDED } from "../types/index";
import { RedisManager } from "../RedisManager";
import fs from "fs";
import { error } from "console";

export const BASE_CURRENCY = "INR";

interface UserBalance { //in balance we have two types base asset & quote asset
    [ key : string ] :{
        available : number;
        locked : number;
    }
}

interface props{
    p :  number,
    qty : number,
    t : number,
}

interface Trade24h{
    trades : props[]
}

interface userid_prop{
    password : string,
    userId  : string
}

export class Engine{
    private orderbooks : Orderbook[] = [];
    private balances : Map<string,UserBalance> = new Map();
    private markets_24hr : Map<string,Trade24h> = new Map();
    private users : Map<string,userid_prop> = new Map();

    constructor(){
        let snapshot = null; 
        try{
            snapshot = fs.readFileSync("./snapshot.json");
            snapshot = JSON.parse(snapshot.toString());
            this.orderbooks = snapshot.orderbooks.map((o: any) => new Orderbook(o.baseAsset, o.bids, o.asks, o.lastTradeId, o.currentPrice));
            this.balances = new Map(snapshot.balances);
            this.users = new Map(snapshot.users);
            this.markets_24hr = new Map(snapshot.markets_24hr);
        } catch(e) {
            this.orderbooks = [new Orderbook("TATA", [], [], 0, 0)];
            this.setBaseBalances();
        }
        
 
        setInterval(()=>{
            this.saveSnapshot();
        }, 1000 * 3);
    }

    saveSnapshot(){
        let snapshotSnapshot = {
        orderbooks: this.orderbooks.map(o => o.getSnapshot()),
        balances: Array.from(this.balances.entries()),
        users: Array.from(this.users.entries()).map(([username, user]) => [username, user]),
        markets_24hr: Array.from(this.markets_24hr.entries()).map(([symbol, trade24h]) => [
            symbol,
            { trades: trade24h?.trades ?? [] }
        ])
        };
        fs.writeFileSync("./snapshot.json", JSON.stringify(snapshotSnapshot));
    }

    setBaseBalances() {
        this.balances.set("1", {
            [BASE_CURRENCY]: {
                available: 10000000,
                locked: 0
            },
            "TATA": {
                available: 10000000,
                locked: 0
            }
        });

        this.balances.set("2", {
            [BASE_CURRENCY]: {
                available: 10000000,
                locked: 0
            },
            "TATA": {
                available: 10000000,
                locked: 0
            }
        });

        this.balances.set("5", {
            [BASE_CURRENCY]: {
                available: 10000000,
                locked: 0
            },
            "TATA": {
                available: 10000000,
                locked: 0
            }
        });
    }

    checkAndLockFunds(baseAsset: string, quoteAsset: string, side: "buy" | "sell", userId: string, price: string, quantity: string) {
        if (side === "buy") {
            let UserBalance = this.balances.get(userId);
            if (!UserBalance || (UserBalance?.[quoteAsset]?.available || -1) < Number(quantity) * Number(price)) {
                throw new Error("Insufficient funds");
            }

            UserBalance[quoteAsset].available = UserBalance[quoteAsset].available - (Number(quantity) * Number(price));

            UserBalance[quoteAsset].locked = UserBalance[quoteAsset].locked + (Number(quantity) * Number(price));
        
        } else {
            let UserBalance = this.balances.get(userId);
            if (!UserBalance || (UserBalance?.[baseAsset].available || -1) < Number(quantity)) {
                throw new Error("Insufficient funds");
            }

            UserBalance[baseAsset].available = UserBalance[baseAsset].available - (Number(quantity));

            UserBalance[baseAsset].locked = UserBalance[baseAsset].locked + (Number(quantity));
        }
    }

    updateBalance(userId: string, baseAsset: string, quoteAsset: string, side: "buy" | "sell", fills: Fill[], executedQty: number) {
        if (side === "buy") {
            fills.forEach(fill => {
                // Update quote asset balance
                //@ts-ignore
                this.balances.get(fill.otherUserId)[quoteAsset].available = this.balances.get(fill.otherUserId)?.[quoteAsset].available + (fill.qty * fill.price);

                //@ts-ignore
                this.balances.get(userId)[quoteAsset].locked = this.balances.get(userId)?.[quoteAsset].locked - (fill.qty * fill.price);

                // Update base asset balance

                //@ts-ignore
                this.balances.get(fill.otherUserId)[baseAsset].locked = this.balances.get(fill.otherUserId)?.[baseAsset].locked - fill.qty;

                //@ts-ignore
                this.balances.get(userId)[baseAsset].available = this.balances.get(userId)?.[baseAsset].available + fill.qty;

            });
            
        } else {
            fills.forEach(fill => {
                // Update quote asset balance
                //@ts-ignore
                this.balances.get(fill.otherUserId)[quoteAsset].locked = this.balances.get(fill.otherUserId)?.[quoteAsset].locked - (fill.qty * fill.price);

                //@ts-ignore
                this.balances.get(userId)[quoteAsset].available = this.balances.get(userId)?.[quoteAsset].available + (fill.qty * fill.price);

                // Update base asset balance

                //@ts-ignore
                this.balances.get(fill.otherUserId)[baseAsset].available = this.balances.get(fill.otherUserId)?.[baseAsset].available + fill.qty;

                //@ts-ignore
                this.balances.get(userId)[baseAsset].locked = this.balances.get(userId)?.[baseAsset].locked - (fill.qty);

            });
        }
    }

    createDbTrades(fills: Fill[], market: string, side : "buy" | "sell", userId: string) {
        fills.forEach(fill => {
            RedisManager.getInstance().pushMessage({
                type: TRADE_ADDED,
                data: {
                    market: market,
                    id: fill.tradeId.toString(),
                    isBuyerMaker: (side==="buy"), // TODO: Is this right?
                    price: fill.price,
                    quantity: fill.qty.toString(),
                    quoteQuantity: (fill.qty * Number(fill.price)).toString(),
                    timestamp: Number(fill.time),
                }
            });
        });
    }

    publishWsKlines(fills: Fill[], userId: string, market: string) {
        // Aggregate fills into OHLCV
        if (fills.length === 0) return;

        const open = fills[0].price;
        const close = fills[fills.length - 1].price;
        const high = Math.max(...fills.map(f => parseFloat(f.price)));
        const low = Math.min(...fills.map(f => parseFloat(f.price)));
        const baseVolume = fills.reduce((sum, f) => sum + Number(f.qty), 0);
        const quoteVolume = fills.reduce((sum, f) => sum + (f.qty ? Number(f.qty) : Number(f.price) * Number(f.qty)),0);


        RedisManager.getInstance().publishMessage(`klines@${market}`, {
            stream: `klines@${market}`,
            data: {
                e: "klines",
                s: market,
                id: Number(userId),
                o: open.toString(),   // open
                c: close.toString(),  // close
                h: high.toString(),   // high
                l: low.toString(),    // low
                v: baseVolume.toString(),   // base asset volume
                V: quoteVolume.toString(), 
                T: Date.now().toString(),         // close time
            }
        });
    }

    get24hTicker(market: string) {
        let window = this.markets_24hr.get(market);
        if (!window || window.trades.length === 0) return null;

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


    publishWs24hrTrades(fills : Fill[], userId : string , market : string){
        let window = this.markets_24hr.get(market);
        if (!window) {
            window = { trades: [] };
            this.markets_24hr.set(market, window);
        }

        fills.forEach(f => {
            window!.trades.push({
            p: parseFloat(f.price),
            qty: f.qty,
            t: Number(f.time),
            });
        });

        const cutoff = Date.now() - (24 * 60 * 60 * 1000);
        window.trades = window.trades.filter(trade => trade.t >= cutoff);
        this.markets_24hr.set(market , window);
        let updated_24hTrade = this.get24hTicker(market);
        
        RedisManager.getInstance().publishMessage(`trade24hr@${market}`, {
            stream: `trade24hr@${market}`,
            data: {
                e: "trade24hr",
                l: updated_24hTrade?.lastPrice ?? "0",
                f: updated_24hTrade?.firstPrice ?? "0",
                L: updated_24hTrade?.low?? "0",
                H : updated_24hTrade?.high?? "0",
                pc: updated_24hTrade?.priceChange ?? "0",
                pcp: updated_24hTrade?.priceChangePercent ?? "0",
                s: updated_24hTrade?.symbol ?? market,
                v: updated_24hTrade?.volume ?? "0",
                V: updated_24hTrade?.quoteVolume ?? "0"
            }

        });
    }


    publishWsTrades(fills: Fill[], userId: string, market: string) {
        fills.forEach(fill => {
            RedisManager.getInstance().publishMessage(`trade@${market}`, {
                stream: `trade@${market}`,
                data: {
                    e: "trade",
                    t: fill.tradeId,
                    m: fill.otherUserId==userId, // TODO: Is this right?
                    p: fill.price,
                    q: fill.qty.toString(),
                    s: market,
                    T: fill.time,
                }
            });
        });
    }
    

    //we need to send [price , quantity] how the quantity is changed
    publisWsDepthUpdates(fills: Fill[], price: string, side: "buy" | "sell", market: string) {
        const orderbook = this.orderbooks.find(o => o.ticker() === market);
        if (!orderbook) {
            return;
        }
        const depth = orderbook.getDepth();
        if (side === "buy") {
            const fillPrices = [...new Set(fills.map(f => f.price.toString()))]; // unique prices

            const updatedAsks : [string, string][] = fillPrices.map(price => {
                const match = depth?.asks.find(x => x[0].toString() === price);

                if (match) {
                    return [match[0], match[1]]; // found in depth
                }

                return [price, "0"]; // not found → qty=0
            });

            const updatedBid = depth?.bids.find(x => x[0] === price);

            console.log("publish ws depth updates")
            RedisManager.getInstance().publishMessage(`depth@${market}`, {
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

            const updatedBids : [string, string][] = fillPrices.map(price => {
                const match = depth?.bids.find(x => x[0].toString() === price);

                if (match) {
                    return [match[0], match[1]]; // found in depth
                }

                return [price, "0"]; // not found → qty=0
            });
           const updatedAsk = depth?.asks.find(x => x[0] === price);

           console.log("publish ws depth updates")
           RedisManager.getInstance().publishMessage(`depth@${market}`, {
               stream: `depth@${market}`,
               data: {
                   a: updatedAsk ? [updatedAsk] : [],
                   b: updatedBids,
                   e: "depth"
               }
           });
        }
    }

    sendUpdatedDepthAt(price: string, market: string , order : Order) {
        const orderbook = this.orderbooks.find(o => o.ticker() === market);
        if (!orderbook) {
            return;
        }
        const depth = orderbook.getDepth();
        const updatedBids = depth?.bids.filter(x => x[0] === price);
        const updatedAsks = depth?.asks.filter(x => x[0] === price);
        
        RedisManager.getInstance().publishMessage(`depth@${market}`, {
            stream: `depth@${market}`,
            data: {
                a: updatedAsks.length ? updatedAsks : [],
                b: updatedBids.length ? updatedBids : [],
                e: "depth"
            }
        });
    }

    createOrder(market : string, price : string , quantity : string, side : "buy" | "sell" , userId : string){
        let orderbook = this.orderbooks.find(o => o.ticker() === market); //take orderbook of specific market
        let baseAsset = market.split("_")[0];
        let quoteAsset = market.split("_")[1];
        
        if(!orderbook){ 
            throw new Error("orderbook not found ")
        }

        const userBalance = this.balances.get(userId);
        if(!userBalance) throw new Error("userbalance not found");
        if (!userBalance[baseAsset]) {
            this.balances.get(userId)![baseAsset] = { available: 0, locked: 0 }; // initialize the new market for this user
        }

        
        this.checkAndLockFunds(baseAsset , quoteAsset , side , userId , price , quantity);

        let order : Order = {
            price : Number(price),
            quantity : Number(quantity),
            orderId :  Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
            filled : 0,
            side,
            userId
        }

        let { fills , executedQty } = orderbook.addOrder(order);
        console.log(this.orderbooks);
        this.updateBalance(userId, baseAsset, quoteAsset, side, fills, executedQty);
        this.createDbTrades(fills, market, side,  userId);
        //this.updateDbOrders(order, executedQty, fills, market);
        this.publishWsKlines(fills,price, market);
        this.publisWsDepthUpdates(fills, price, side, market);
        if(fills.length > 0){  
            this.publishWsTrades(fills, userId , market);
            this.publishWs24hrTrades(fills,userId , market); 
        }

        return { executedQty, fills, orderId: order.orderId };
    }



    process({ message, clientId }: {message: MessageFromApi, clientId: string}) {
        switch (message.type) {
            case CREATE_ORDER:
                try {
                    const { executedQty, fills, orderId } = this.createOrder(message.data.market, message.data.price, message.data.quantity, message.data.side, message.data.userId);
                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "ORDER_PLACED",
                        payload: {
                            orderId,
                            executedQty,
                            fills
                        }
                    });
                } catch (e) {
                    console.log(e);
                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "ORDER_CANCELLED",
                        payload: {
                            orderId: "",
                            executedQty: 0,
                            remainingQty: 0
                        }
                    });
                }
                break;
            case ON_RAMP:
                let userId = message.data.userId;
                let amount = Number(message.data?.amount?? "0");
                let market = message.data?.market?? "";
                let qty = message.data?.qty?? "0";
                let type = message.data.type;
                if(type) this.onRamp_base(userId,qty, market);
                else this.onRamp_quote(userId, amount);
                let data : string ="";
                if(Number(qty)  > 0 && Number(amount) > 0) data = "Deposit Successful";
                else data="Withdraw Successful"
                RedisManager.getInstance().sendToApi(clientId, {
                    type: "ONRAMP",
                    payload: {
                        message : data
                    }
                });
                break;
            case GET_DEPTH:
                try {
                    let market = message.data.market;
                    let orderbook = this.orderbooks.find(o => o.ticker() === market);
                    if (!orderbook) {
                        throw new Error(" orderbook not found");
                    }
                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "DEPTH",
                        payload: orderbook.getDepth()
                    });
                } catch (e) {
                    console.log(e);
                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "DEPTH",
                        payload: {
                            bids: [],
                            asks: []
                        }
                    });
                }
                break;
            case TRADE24HR : 
                try{
                    let data = this.get24hTicker(message.data.market);
                    console.log(data);
                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "TRADE24HR",
                        payload : {
                            firstPrice: data?.firstPrice ?? '0',
                            high: data?.high ?? '0',
                            lastPrice: data?.lastPrice ?? '0',
                            low: data?.low??'0',
                            priceChange: data?.priceChange??'0',
                            priceChangePercent: data?.priceChangePercent?? '0',
                            quoteVolume: data?.quoteVolume?? '0',
                            symbol: data?.symbol?? '0',
                            volume: data?.volume?? '0',
                        }
                    });
                } catch(e){
                    throw new Error("server down");
                }
                break ;
            case SIGNIN :
                try{
                    const { username , password } = message.data;
                    const id = this.checkAndaddUSER(username , password);
                    RedisManager.getInstance().sendToApi(clientId, {
                        type : "LOGIN",
                        payload : {
                            userId : id as string,
                            username
                        }
                    });
                }catch(e){
                    throw new Error("server down");
                }
                break;
            case GET_OPEN_ORDERS:{
                try {
                    const { market , userId } = message.data;
                    console.log(market , userId + "get open orders")
                    const openOrderbook = this.orderbooks.find(o => o.ticker() === market);
                    if (!openOrderbook) {
                        throw new Error("No orderbook found");
                    }
                    const openOrders = openOrderbook.getOpenOrders(userId);

                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "OPEN_ORDERS",
                        payload: openOrders
                    }); 
                } catch(e) {
                    console.log(e);
                }
                break;
            }
            case CANCEL_ORDER:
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
                        const price = cancelOrderbook.cancelBid(order)
                        const leftQuantity = (order.quantity - order.filled) * order.price;
                        //@ts-ignore
                        this.balances.get(order.userId)[BASE_CURRENCY].available += leftQuantity;
                        //@ts-ignore
                        this.balances.get(order.userId)[BASE_CURRENCY].locked -= leftQuantity;
                        if (price) {
                            this.sendUpdatedDepthAt(price.toString(), cancelMarket , order);
                        }
                    } else {
                        const price = cancelOrderbook.cancelAsk(order)
                        const leftQuantity = order.quantity - order.filled;
                        //@ts-ignore
                        this.balances.get(order.userId)[quoteAsset].available += leftQuantity;
                        //@ts-ignore
                        this.balances.get(order.userId)[quoteAsset].locked -= leftQuantity;
                        if (price) {
                            this.sendUpdatedDepthAt(price.toString(), cancelMarket , order);
                        }
                    }

                    RedisManager.getInstance().sendToApi(clientId, {
                        type: "ORDER_CANCELLED",
                        payload: {
                            orderId,
                            executedQty: 0,
                            remainingQty: 0
                        }
                    });
                    
                } catch (e) {
                    console.log("Error hwile cancelling order", );
                    console.log(e);
                }
                break;
        }
    }

    checkAndaddUSER(username :string ,password : string){
        const exsisting = this.users.get(username);
        if(exsisting){
            if(exsisting.password === password) return exsisting.userId
            else return "-1";
        }else{
            //new user
            let id  = this.users.size;
            let userId = id.toString()
            this.users.set(username, {
                password,
                userId 
            })

            //new balance for this user
            this.balances.set( userId , {
                [BASE_CURRENCY]: {
                    available: 0,
                    locked: 0
                }
            });

            return userId;
        }
    }

    onRamp_quote(userId: string, amount: number ) { //deposit
        const userBalance = this.balances.get(userId);
        if(!userBalance || ((userBalance[BASE_CURRENCY].available + amount) < 0)) throw new Error("no user found") ;
        userBalance[BASE_CURRENCY].available += amount;
        this.balances.set(userId , userBalance);
    }

    onRamp_base(userId: string, qty : string,market : string){
        let baseAsset = market.split("_")[0];
        const userBalance = this.balances.get(userId);
        if(!userBalance) throw new Error("no user found") ;
        if (!userBalance[baseAsset]) {
            userBalance[baseAsset] = { available: 0, locked: 0 }; // initialize 
        }

        if(userBalance[baseAsset].available + Number(qty) < 0) throw new Error("no user found")
        userBalance[baseAsset].available += Number(qty);

        //add the new market to balances
        this.balances.set(userId , userBalance);

        //add to order book.if,it is new market 
        const orderbook = this.orderbooks.find(o => o.ticker() === market);
        if(!orderbook){
            this.orderbooks.push(new Orderbook(baseAsset, [], [], 0, 0));
            console.log(market + "added to order book");
        }
    }
}