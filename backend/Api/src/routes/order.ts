import { Router } from "express";
import { RedisManager } from "../RedisManager";
import { CREATE_ORDER , CANCEL_ORDER , GET_OPEN_ORDERS} from "../types";

export const orderRouter = Router();

//create order
orderRouter.post("/", async (req, res)=>{
    console.log(req.body);
    const { market , price , quantity , side , userId } = req.body;
    const response = await RedisManager.getInstance().sendAndAwait({
        type : CREATE_ORDER,
        data : {
            market,
            price,
            quantity,
            side,
            userId      
        }
    });

    res.json( response.payload)
})

//delete order ---->>>>>>> we need to add price while returning
orderRouter.delete("/" , async (req, res) => {
    const { orderId ,market } = req.body;

    const response = await RedisManager.getInstance().sendAndAwait({
        type : CANCEL_ORDER,
        data : {
            orderId,
            market
            // price
        }
    });

    res.json( response.payload)
});

//open orders
orderRouter.post("/open" , async (req,res)=>{
    const { userId , market } = req.body;
    const response = await RedisManager.getInstance().sendAndAwait({
        type : GET_OPEN_ORDERS,
        data : {
            userId ,
            market 
        }
    });

    res.json( response.payload)
})