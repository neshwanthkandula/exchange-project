import { getDepth , getTicker  } from "@/app/utils/httpClient";
import { useEffect, useState } from "react";
import { AskTable } from "./AskTable";
import { BidTable } from "./BidTable";
import { Ticker , Depth as DEpth, Trade } from "@/app/utils/types";
import { SignalingManager } from "@/app/utils/SignalingManager";

export function Depth({ market } : {market : string}){
    const [bids , setbids] = useState<[string, string][]>();
    const [asks , setasks] = useState<[string , string][]>();
    const [price , setPrice] = useState<string>("0");


    useEffect( ()=>{
        try{

            getDepth(market).then((d)=>{
                console.log("frontend", d);
                setbids(d.bids);
                setasks(d.asks);
            });

            getTicker(market).then((t)=>{
                setPrice((t.price).toString());
            });

            SignalingManager.getInstance().registerCallback("depth", (data: Partial<DEpth>)  => {
                setasks((prev) => {
                    const updatedAsks = [...prev || []];
                    if(!data?.asks) return updatedAsks;
                    data.asks.forEach(([price, quantity]) => {
                        const existing = updatedAsks.find(([p]) => p === price);
                        if (existing) {
                            if(Number(quantity) === 0) updatedAsks.splice(updatedAsks.indexOf(existing), 1);
                            else existing[1] = quantity;
                        } else {
                            updatedAsks.push([price, quantity]);
                        }
                    });
                    return updatedAsks;
                });

                
                setbids((prev) => {
                    const updatedbids = [...prev || []];
                    if(!data?.bids) return updatedbids;
                    data.bids.forEach(([price, quantity]) => {
                        const existing = updatedbids.find(([p]) => p === price);
                        if (existing) {
                            if(Number(quantity) == 0) updatedbids.splice(updatedbids.indexOf(existing), 1);
                            else existing[1] = quantity;
                        } else {
                            updatedbids.push([price, quantity]);
                        }
                    });
                    return updatedbids;
                });
            }, `DEPTH-${market}`);
            SignalingManager.getInstance().sendMessage({"method":"SUBSCRIBE","params":[`depth@${market}`]}	);

            SignalingManager.getInstance().registerCallback("trade", (data: Partial<Trade>)  => {
                setPrice((prevPrice) => {
                    if (!data?.price) return prevPrice;
                    return data.price;
                });
            }, `TRADE-${market}`);

            SignalingManager.getInstance().sendMessage({"method":"SUBSCRIBE","params":[`trade@${market}`]}	);

        }catch(e){
            console.log("server down")
            throw new Error("server is down");
        }

        return () => {
            SignalingManager.getInstance().deRegisterCallback("depth", `DEPTH-${market}`);
            SignalingManager.getInstance().sendMessage({"method":"UNSUBSCRIBE","params":[`depth@${market}`]}	);

            SignalingManager.getInstance().deRegisterCallback("trade", `TRADE-${market}`);
            SignalingManager.getInstance().sendMessage({"method":"UNSUBSCRIBE","params":[`trade@${market}`]}	);
        }
    },[]);

    return <div>
        <TableHeader/>
        {asks && <AskTable asks={asks} />}
        <div>
            <span>₹{price}</span>
        </div>
        {bids && <BidTable bids={bids} />}
    </div>
}

function TableHeader() {
    return <div className="flex justify-between text-xs">
        <div className="text-white">Price</div>
        <div className="text-slate-500">Size</div>
        <div className="text-slate-500">Total</div>
   </div>
}