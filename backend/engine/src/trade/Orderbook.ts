const BASE_CURRENCY = "INR";

export interface Order{
    price : number;
    quantity : number;
    orderId : string;
    filled : number;
    side : "buy" | "sell";
    userId : string;
}

export interface Fill {
    price: string;
    qty: number;
    tradeId: number;
    otherUserId: string;
    markerOrderId: string;
    time : string
}


export class Orderbook{
    bids : Order[];
    asks : Order[];
    baseAsset : string;
    quoteAsset : string = BASE_CURRENCY;
    lastTradeId : number;
    currentPrice : number;

    constructor(baseAsset : string, bids : Order[],asks : Order[] , lastTradeId: number, currentPrice: number){
        this.asks = asks;
        this.bids = bids;
        this.baseAsset = baseAsset;
        this.lastTradeId = lastTradeId;
        this.currentPrice = currentPrice;
    }

    ticker(){
        return `${this.baseAsset}_${this.quoteAsset}`;
    }

    getSnapshot(){ //take a snapshot of orderbook
        return {
            baseAsset : this.baseAsset,
            bids : this.bids,
            asks : this.asks,
            lastTradeId : this.lastTradeId,
            currentPrice : this.currentPrice
        }
    }

    addOrder(order: Order): {
        executedQty: number,
        fills: Fill[]
    } {
        if (order.side === "buy") {
            const {executedQty, fills} = this.matchAsk(order); 
            order.filled = 0; order.quantity-= executedQty;
            if(order.quantity!=0) this.bids.push(order);
            return {
                executedQty,
                fills
            }
        } else {
            const {executedQty, fills} = this.matchBid(order);
            order.filled = 0; order.quantity-= executedQty;
            if(order.quantity!=0) this.asks.push(order);
            return {
                executedQty,
                fills
            }
        }
    }

    matchAsk(order: Order): {fills: Fill[], executedQty: number} {
        console.log("match ask");
        //asks in ascending order
        let fills: Fill[] = [];
        let executedQty = 0, price = order.price;

        //sort this.ask in ascending order
        this.asks.sort((a,b) => a.price - b.price);
        for (let i = 0; i < this.asks.length; i++) {
            if(this.asks[i].userId === order.userId) continue;
            if (this.asks[i].price <= price && executedQty < order.quantity && price > 0) {
                let filledQty = Math.min((order.quantity - executedQty), this.asks[i].quantity);
                executedQty += filledQty;
                this.asks[i].filled += filledQty;
                fills.push({
                    price: this.asks[i].price.toString(),
                    qty: filledQty,
                    tradeId: this.lastTradeId++,
                    otherUserId: this.asks[i].userId,
                    markerOrderId: this.asks[i].orderId,
                    time : (Date.now()).toString()
                });
            }
        }

        for (let i = 0; i < this.asks.length; i++) {
            let x =  (this.asks[i].quantity - this.asks[i].filled);
            this.asks[i].quantity=x; this.asks[i].filled=0;
            if(this.asks[i].quantity === 0){
                this.asks.splice(i, 1);
                i--;
            }
        }
        
        return {
            fills,
            executedQty
        };
    }

    matchBid(order: Order): {fills: Fill[], executedQty: number} {
        console.log("match Bid");
        //bids in descending order
        let fills: Fill[] = [];
        let executedQty = 0;

         //sort this.bid in descending order
         this.bids.sort((a,b) => b.price - a.price);
        for (let i = 0; i < this.bids.length; i++) {
            if (this.bids[i].price >= order.price && executedQty < order.quantity && this.bids[i].userId !== order.userId) {
                let amountRemaining = Math.min(order.quantity - executedQty, this.bids[i].quantity);
                executedQty += amountRemaining;
                this.bids[i].filled += amountRemaining;
                fills.push({
                    price: this.bids[i].price.toString(),
                    qty: amountRemaining,
                    tradeId: this.lastTradeId++,
                    otherUserId: this.bids[i].userId,
                    markerOrderId: this.bids[i].orderId,
                    time : (Date.now()).toString()
                });
            }
        }

        for (let i = 0; i < this.bids.length; i++) {
             let x =  (this.bids[i].quantity - this.bids[i].filled);
            this.bids[i].quantity=x; this.bids[i].filled=0;
            if(this.bids[i].quantity === 0){
                this.bids.splice(i, 1);
                i--;
            }
        }
        
        return {
            fills,
            executedQty
        };
    }

    getDepth() {
        let bids: [string, string][] = [];
        let asks: [string, string][] = [];

        let bidsObj: {[key: string]: number} = {};
        let asksObj: {[key: string]: number} = {};

        for (let i = 0; i < this.bids.length; i++) {
            let order = this.bids[i];
            if (!bidsObj[order.price]) {
                bidsObj[order.price] = 0;
            }
            bidsObj[order.price] += (order.quantity-order.filled);
        }

        for(let i = 0; i < this.asks.length; i++) {
            let order = this.asks[i];
            if (!asksObj[order.price]) {
                asksObj[order.price] = 0;
            }
            asksObj[order.price] += (order.quantity-order.filled);
        }

        for (const price in bidsObj) {
            bids.push([price, bidsObj[price].toString()]);
        }

        for (const price in asksObj) {
            asks.push([price, asksObj[price].toString()]);
        }

        return {
            bids,
            asks
        };
    }

    getOpenOrders(userId : string) : Order[]{
        const asks = this.asks.filter(x => x.userId === userId);
        const bids = this.bids.filter(x => x.userId === userId);
        return [...asks , ...bids];
    }

    cancelBid(order : Order){
        const index = this.bids.findIndex(x => x.orderId === order.orderId);
        if(index !== -1){
            let price = this.bids[index].price;
            this.bids.splice(index, 1);
            return price;
        }else throw new Error("cancel bid error")
    }

    cancelAsk(order: Order) {
        let index = this.asks.findIndex(x => x.orderId === order.orderId);
        if (index !== -1) {
            let price = this.asks[index].price;
            this.asks.splice(index, 1);
            return price
        }else throw new Error("cancel ask error")
    }

}
