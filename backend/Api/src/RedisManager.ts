import { RedisClientType , createClient } from "redis";
import { MessageToEngine } from "./types/to";
import { MessageFromOrderbook } from "./types";


// createClient() 
// publisher.publish("channel", message)
// subscriber.subscribe("channel", callback)

export class RedisManager {
    private client : RedisClientType; //pubs/subs
    private publisher : RedisClientType; //queue
    private static instance : RedisManager;

    //singleton 
    private constructor(){ 
        this.client = createClient();
        this.client.connect();
        this.publisher = createClient();
        this.publisher.connect();
    }

    public static getInstance(){
        if(!this.instance){
            this.instance = new RedisManager();
        }
        return this.instance;
    }

    public sendAndAwait(message : MessageToEngine){
        return new Promise<MessageFromOrderbook>((resolve)=>{
            const id = this.getRandomClientId(); // we eventually actual data

            //recieve data from pubs/subs when message is published
            this.client.subscribe(id, (message)=>{
                this.client.unsubscribe(id);
                resolve(JSON.parse(message));
            });

            //push message to queue
            this.publisher.lPush("messages" , JSON.stringify({clientId : id ,message}));

        })
    }

    public getRandomClientId(){
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }
}