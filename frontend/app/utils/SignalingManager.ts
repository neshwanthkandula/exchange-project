import { Ticker , Trade , Depth , KLine } from "../utils/types";

export const BASE_URL = `ws://${process.env.NEXT_PUBLIC_VM_IP}:3001`

export class SignalingManager{
    private ws : WebSocket;
    private static instance :  SignalingManager;
    private bufferMessages : any[] = [];
    private callbacks: any = {};
    private id : number;
    private initialized : boolean = false;

    private constructor(){
        this.ws = new WebSocket(BASE_URL);
        this.bufferMessages = [];
        this.id=1;
        this.init();
    }

    public static getInstance() {
        if (!this.instance)  {
            this.instance = new SignalingManager();
        }
        return this.instance;
    }

    init(){
        this.ws.onopen = () =>{ //handling send data
            this.initialized = true;
            this.bufferMessages.forEach((message)=>{
                this.ws.send(JSON.stringify(message));
            })
            this.bufferMessages = [];
        }



        //handling reciving data
        this.ws.onmessage = (event) =>{
            const message = JSON.parse(event.data);
            const type = message.data.e;
            if(this.callbacks[type]){ //subscribers
                this.callbacks[type].forEach(({ callback  } : { callback : any })=>{
                    if(type == "trade24hr"){
                        console.log("on meassage in ws ")
                        const newTicker :  Partial<Ticker> = {
                            lastPrice : message.data.l,
                            firstPrice : message.data.f,
                            high : message.data.H,
                            low : message.data.L,
                            volume: message.data.v,
                            quoteVolume: message.data.V,
                            symbol: message.data.s,
                            priceChange : message.data.pc,
                            priceChangePercent : message.data.pcp
                        }

                        
                        callback(newTicker);
                    }

                    if(type == "trade"){
                         const newTrade: Partial<Trade> = {
                            id: String(message.data.t),
                            isBuyermaker: message.data.m,
                            price: message.data.p,
                            quantity: message.data.q,
                            quoteQuantity: (parseFloat(message.data.p) * parseFloat(message.data.q)).toString(),
                            timestamp: Number(message.data.T),
                            market: message.data.s,
                        };
                        
                        callback(newTrade);
                    }

                    if(type == "depth"){
                        const newDepth : Partial<Depth> = {
                            bids: message.data.b,
                            asks: message.data.a,
                            lastUpdateId: message.data.u,
                            timestamp : message.data.T
                        }
                        callback(newDepth);
                    }

                    if(type == "kline"){
                        const newKLine : Partial<KLine> = {
                            start: message.data.t,
                            end : message.data.T,
                            open: message.data.o,
                            close: message.data.c,
                            high: message.data.h,
                            low: message.data.l,
                            volume: message.data.v
                        }
                        callback(newKLine);
                    }
                })
            }
        }
    }

    sendMessage(data : any){
        const message = {
            ...data,
            id : this.id++
        }

        if(!this.initialized){
            this.bufferMessages.push(message);
        }else{
            this.ws.send(JSON.stringify(message));
        }
    }

    //handling recieving data
    async registerCallback(type : string , callback : any ,id : string){
        this.callbacks[type]= this.callbacks[type] || [];
        this.callbacks[type].push({callback , id });
    }

    async deRegisterCallback(type : string ,id : string){
        if(this.callbacks[type]){
            const index= this.callbacks[type].findIndex((cb: any) => cb.id === id);
            if(index !== -1){
                this.callbacks[type].splice(index,1);
            }
        }
    }
}