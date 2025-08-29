import { CANCEL_ORDER, ON_RAMP , CREATE_ORDER, GET_DEPTH, GET_OPEN_ORDERS, TRADE24HR , SIGNIN } from "."

export type MessageToEngine =
  | {
      type: typeof CREATE_ORDER;
      data: {
        market: string;
        price: string;
        quantity: string;
        side: "buy" | "sell";
        userId: string;
      };
    }
  | {
      type: typeof CANCEL_ORDER;
      data: {
        orderId: string;
        market: string;
      };
    }
  | {
      type: typeof ON_RAMP;
      data: {
        type : boolean, //1->base,0->quote
        userId: string;
        amount: string;
        market: string;
        qty : string;
      };
    }
  | {
      type: typeof GET_DEPTH;
      data: {
        market: string;
      };
    }
  | {
      type: typeof GET_OPEN_ORDERS;
      data: {
        userId: string;
        market: string;
      };
    } |{
      type : typeof SIGNIN,
      data : {
        username : string,
        password : string
      }
    }| {
      type : typeof TRADE24HR,
      data : {
        userId : string,
        market : string
      }
    };
