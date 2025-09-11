
export interface KLine{
    start: string;
    end : string;
    high : string;
    low : string;
    open : string;
    close : string;
    trades: string;
    volume: string;
    quoteVolume: string;
}

export interface Trade{
    id : string,
    isBuyermaker : boolean,
    price : string,
    quantity : string,
    quoteQuantity : string,
    timestamp : number,
    market : string
}

export interface Depth {
    bids: [string, string][],
    asks: [string, string][],
    lastUpdateId: string,
    timestamp : string
}

export interface props{
    userId  : string,
    trade_time   : string,
    market  : string,
    price  : number,
    volume  : number ,
    currency_code  : string,
    f : boolean
}

export interface Ticker {
    firstPrice: string,
    high : string,
    lastPrice : string,
    low : string,
    priceChange : string,
    priceChangePercent : string,
    quoteVolume : string,
    symbol : string,
    trades : string,
    volume: string
}

//export market{  any }

