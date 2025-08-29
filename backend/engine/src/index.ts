import { createClient } from "redis"
import { Engine } from "./trade/Engine";


//getting the data from redis queue and sending to engine
//here the room = "messages"

console.log("index  queue from api")
async function main(){
    const engine = new Engine();
    const redisClient  = createClient();
    await redisClient.connect();
    console.log("redis connected at engine");
    
    while(true){
        const response = await redisClient.lPop("messages" as string);
        if(!response){

        }else {
            engine.process(JSON.parse(response));
        }
    }
}

main();