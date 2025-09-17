import axios from "axios"
import { Depth , KLine , Ticker ,Trade ,props} from "./types"

const BASE_URL = `http://${process.env.NEXT_PUBLIC_VM_IP}:3000/api/v1`;

export async function getTicker(market: string): Promise<props> {
    const tickers = await getTickers();
    const ticker = tickers.find(t => t.market === market);
    if (!ticker) {
        throw new Error(`No ticker found for ${market}`);
    }
    return ticker;
}

export async function getTickers(): Promise<props[]> {
    console.log("///url");
    const res = await axios.get(`${BASE_URL}/tickers`);
    console.log(res.data);
    return res.data;
}

export async function getTrade24hr(market : string) : Promise<Ticker>{
    const userId = '1';
    const res = await axios.post(`${BASE_URL}/trade24hr`,{
        market,
        userId
    });

    console.log(res.data);
    return res.data;
}

export async function getDepth(market : string) : Promise<Depth>{
    const res = await axios.get(`${BASE_URL}/depth?symbol=${market}`);
    return res.data;
}

export async function getTrades(market : string) : Promise<Trade[]>{
    const res = await axios.get(`${BASE_URL}/trade?symbol=${market}`);
    return res.data;
}

export async function SIGNIN(username : string , password : string) {
    console.log("sigin function" + username + password);
    const res = await axios.post(`${BASE_URL}/signin`,{
        username,
        password
    })

    console.log("sigin function" + res.data.userId + res.data.username);
    return res.data;
}


//we don't clear about this
export async function getKlines(market: string): Promise<KLine[]> {
    const response = await axios.get(`${BASE_URL}/klines?symbol=${market}`);
    const data: KLine[] = response.data;
    return data.sort((x, y) => (Number(x.end) < Number(y.end) ? -1 : 1));
}