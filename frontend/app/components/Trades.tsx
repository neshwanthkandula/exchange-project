"use-client"

import React, { useEffect, useState } from 'react'
import  { Trade } from '@/app/utils/types';
import { getTrades } from '@/app/utils/httpClient';
import { SignalingManager } from '@/app/utils/SignalingManager';


export function Trades({ market, active }: { market: string; active: boolean }) {
  const [trades, setTrades] = useState<Partial<Trade>[]>([]);

  useEffect(() => {
    if (!active) return; // only subscribe when visible

    getTrades(market).then((data) => {
      const normalized = data.map((d: any) => ({
        id: d.userid,
        isBuyermaker: d.f,
        price: String(d.price),
        quantity: String(d.qty),
        quoteQuantity: String(d.volume),
        timestamp: new Date(d.trade_time).getTime(),
        market: d.market,
      }));
      setTrades(normalized.slice(-100));
    });

    SignalingManager.getInstance().registerCallback(
      "trade",
      (data: Partial<Trade>) => {
        if (!data) return;
        setTrades((prev = []) => {
          const updatedTrades = [data, ...prev];
          return updatedTrades.slice(0, 100); // keep only latest 100
        });
      },
      `TRADE-${market}`
    );

    SignalingManager.getInstance().sendMessage({
      method: "SUBSCRIBE",
      params: [`trade@${market}`],
    });

    return () => {
      SignalingManager.getInstance().deRegisterCallback("trade", `TRADE-${market}`);
      SignalingManager.getInstance().sendMessage({
        method: "UNSUBSCRIBE",
        params: [`trade@${market}`],
      });
    };
  }, [market, active]);

  if (!active) return null;
  return (
  <div className="flex flex-col bg-black text-white text-sm font-mono">
    {trades
      .slice()
      .map((t, i) => {
        // Ensure timestamp exists
        const date = t.timestamp ? new Date(t.timestamp) : null;
        const timeStr = date ? date.toLocaleTimeString() : "--:--:--";
        const dateStr = date ? date.toLocaleDateString() : "--/--/----";

        return (
          <div
            key={i}
            className="flex justify-between items-center px-2 py-1 border-b border-slate-800"
          >
            {/* price with red/green and INR symbol */}
            <span
              className={t.isBuyermaker ? "text-green-400" : "text-red-400"}
            >
              ₹{t.price}
            </span>

            {/* quantity */}
            <span className="text-gray-300">{t.quantity}</span>

            {/* timestamp: time + small date */}
            <span className="flex flex-col text-right text-xs text-gray-500">
              <span>{timeStr}</span>
              <span className="text-[10px] opacity-70">{dateStr}</span>
            </span>
          </div>
        );
      })}
  </div>
);



}
