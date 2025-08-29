import { Router } from "express";
import { RedisManager } from "../RedisManager";
import { ON_RAMP} from "../types";

export const onRampRouter = Router();

onRampRouter.post("/", async (req, res)=>{
    const { market , qty , type , userId , amount } = req.body;
    const response = await RedisManager.getInstance().sendAndAwait({
        type : ON_RAMP,
        data : {
            market,
            qty,
            userId,
            type,
            amount   
        }
    });

    res.json( response.payload)
});