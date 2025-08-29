//TODO: Can we share the types between the ws layer and the engine?

export type TickerUpdateMessage = {
    stream: string, 
    data: {
        T : string;
        o?: string,
        c?: string,
        h?: string,
        l?: string,
        v?: string,
        V?: string,
        s?: string,
        id: number,
        e: "klines"
    }
}

export type DepthUpdateMessage = {
    stream: string,
    data: {
        b?: [string, string][],
        a?: [string, string][],
        e: "depth"
    }
}

export type TradeAddedMessage = {
    stream: string,
    data: {
        e: "trade",
        t: number,
        m: boolean,
        p: string,
        q: string,
        s: string, // symbol
        T : string
    }
}

export type Trade24hr= {
    stream : string,
    data : {
        e: "trade24hr",
        l : string,
        f : string,
        H : string,
        L : string,
        pc : string,
        pcp : string,
        s  : string,
        v  : string,
        V : string
    }
}

export type WsMessage = TickerUpdateMessage | DepthUpdateMessage | TradeAddedMessage | Trade24hr;