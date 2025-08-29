import { TRADE24HR } from "./toApi";

export const CREATE_ORDER = "CREATE_ORDER" as const;
export const CANCEL_ORDER = "CANCEL_ORDER" as const;
export const ON_RAMP = "ON_RAMP" as const;
export const SIGNIN = "SIGN_IN" as const;
export const GET_DEPTH = "GET_DEPTH" as const;
export const GET_OPEN_ORDERS = "GET_OPEN_ORDERS" as const;


//TODO: Can we share the types between the api and the engine?
export type MessageFromApi = | {
    type: typeof CREATE_ORDER,
    data: {
        market: string,
        price: string,
        quantity: string,
        side: "buy" | "sell",
        userId: string
    }
} | {
    type: typeof CANCEL_ORDER,
    data: {
        orderId: string,
        market: string,
    }
} | {
    type: typeof ON_RAMP,
    data: {
        type : boolean,
        amount: string,
        userId: string,
        market: string,
        qty : string
    }
} | {
    type: typeof GET_DEPTH,
    data: {
        market: string,
    }
} | {
    type: typeof GET_OPEN_ORDERS,
    data: {
        userId: string,
        market: string
    }
} | {
    type : typeof TRADE24HR,
    data : {
        market : string,
        userId : string
    }
} |{
    type : typeof SIGNIN,
    data : {
    username : string,
    password : string
    }
}