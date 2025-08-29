export const CREATE_ORDER = "CREATE_ORDER" as const;
export const CANCEL_ORDER = "CANCEL_ORDER" as const;
export const ON_RAMP = "ON_RAMP" as const;
export const GET_OPEN_ORDERS = "GET_OPEN_ORDERS" as const;
export const GET_DEPTH = "GET_DEPTH" as const;
export const TRADE24HR = "TRADE24HR" as const
export const SIGNIN = "SIGN_IN" as const

export type MessageFromOrderbook = {
    type: "DEPTH",
    payload: {
        market: string,
        bids: [string, string][],
        asks: [string, string][],
    }
} | {
    type: "ORDER_PLACED",
    payload: {
        orderId: string,
        executedQty: number,
        fills: [
            {
                price: string,
                qty: number,
                tradeId: number
            }
        ]
    }
} | {
    type: "ORDER_CANCELLED",
    payload: {
        orderId: string,
        executedQty: number,
        remainingQty: number
    }
} | {
    type: "OPEN_ORDERS",
    payload: {
        orderId: string,
        executedQty: number,
        price: string,
        quantity: string,
        side: "buy" | "sell",
        userId: string
    }[]
} |  {
    type : "TRADE24HR",
    payload : {
        firstPrice: string,
        high: string,
        lastPrice: string,
        low: string,
        priceChange: string,
        priceChangePercent:string, 
        quoteVolume: string,
        symbol: string,
        volume: string
    }
} | {
    type : "LOGIN",
    payload : {
        userId : string,
        username :  string
    }
}