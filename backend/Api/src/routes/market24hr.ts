import { Router } from "express";
import { RedisManager } from "../RedisManager";
import { TRADE24HR } from "../types";
export const market24hrRouter = Router();


market24hrRouter.post("/", async (req, res) => {
    console.log("market24hr");
    const { market , userId } = req.body;
    const response = await RedisManager.getInstance().sendAndAwait({
            type : TRADE24HR,
            data : {
                market,
                userId      
            }
        });
    
        res.json( response.payload);
});

