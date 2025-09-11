
export function AskTable( { asks }  : { asks : [string ,string][] }){
    asks.sort((a,b)=> Number(a[0])-Number(b[0]));
    
    let asksTotal : [string , string , string][] = [],Total : number = 0; 
    for(let i=0;i<Math.min(asks.length,16);i++){
        const [price , quantity] = asks[i];
        Total = Total + Number(quantity);
        asksTotal.push([price , quantity , Total.toString()]);
    }

    asksTotal.reverse();
    return <div>
        {asksTotal.map(([price, quantity , total]) => <Ask maxTotal={Total} key={price} price={price} quantity={quantity} total={Number(total)} />)}
    </div>

}

function Ask({price, quantity, total, maxTotal}: {price: string, quantity: string, total: number, maxTotal: number}) {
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
        background: "rgba(228, 75, 68, 0.325)",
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