
export function BidTable( { bids }  : { bids : [string ,string][] }){
    bids.sort((a,b)=> Number(a[0])-Number(b[0]));
    
    let bidsTotal : [string , string , string][] = [],Total : number = 0; 
    for(let i=bids.length-1,j=0;i>=0 && j<16;i--,j++){
        const [price , quantity] = bids[i];
        Total = Total + Number(quantity);
        bidsTotal.push([price , quantity , Total.toString()]);

    }

    return <div>
        {bidsTotal.map(([price, quantity , total]) => <Bid maxTotal={Total} key={price} price={price} quantity={quantity} total={Number(total)} />)}
    </div>

}

function Bid({price, quantity, total, maxTotal}: {price: string, quantity: string, total: number, maxTotal: number}) {
    return <div
    style={{
        display: "flex",
        position: "relative",
        width: "100%",
        backgroundColor: "transparent",
        overflow: "hidden",
    }}
>
    <div
        style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: `${(100 * total) / maxTotal}%`,
        height: "100%",
        background: "rgba(76, 228, 68, 0.33)",
        transition: "width 0.3s ease-in-out",
        }}
    ></div>
    <div className="flex justify-between text-xs w-full">
        <div>
            {price}
        </div>
        <div>
            {quantity}
        </div>
        <div>
            {total?.toFixed(2)}
        </div>
    </div>
    </div>
}