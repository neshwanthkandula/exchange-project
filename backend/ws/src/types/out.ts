

export type TickerUpdateMessage = {
    type: "ticker",
    data: {
        c?: string,
        h?: string,
        l?: string,
        v?: string,
        V?: string,
        s?: string,
        id: number,
        e: "ticker"
    }
} 

export type DepthUpdateMessage = {
    type: "depth",
    data: {
        b?: [string, string][],
        a?: [string, string][],
        id: number,
        e: "depth"
    }
}

export type Trade24hr= {
    type : "trade24hr",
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

export type OutgoingMessage = TickerUpdateMessage | DepthUpdateMessage | Trade24hr;