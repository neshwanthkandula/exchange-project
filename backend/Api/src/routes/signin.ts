import { Router } from "express";
import { RedisManager } from "../RedisManager";
import { SIGNIN } from "../types";
export const SigninRouter = Router();

//user login
SigninRouter.post("/", async (req, res)=>{
    const { username , password } = req.body;
    const response = await RedisManager.getInstance().sendAndAwait({
        type : SIGNIN,
        data : {
            username,
            password   
        }
    });

    res.json( response.payload)
})