"use client";
import { useEffect, useState } from "react";
import { Ticker } from "../utils/types";
import { getTrade24hr } from "../utils/httpClient";
import { SignalingManager } from "../utils/SignalingManager";

export const MarketBar = ({ market }: { market: string }) => {
  const [ticker, setTicker] = useState<Ticker | null>(null);

  useEffect(() => {
    getTrade24hr(market).then(setTicker);
    SignalingManager.getInstance().registerCallback(
      "trade24hr",
      (data: Partial<Ticker>) =>
        setTicker((prevTicker) => ({
          firstPrice: data?.firstPrice ?? prevTicker?.firstPrice ?? "0",
          high: data?.high ?? prevTicker?.high ?? "0",
          lastPrice: data?.lastPrice ?? prevTicker?.lastPrice ?? "0",
          low: data?.low ?? prevTicker?.low ?? "0",
          priceChange: data?.priceChange ?? prevTicker?.priceChange ?? "0",
          priceChangePercent:
            data?.priceChangePercent ?? prevTicker?.priceChangePercent ?? "0",
          quoteVolume: data?.quoteVolume ?? prevTicker?.quoteVolume ?? "0",
          symbol: data?.symbol ?? prevTicker?.symbol ?? "0",
          trades: data?.trades ?? prevTicker?.trades ?? "0",
          volume: data?.volume ?? prevTicker?.volume ?? "0",
        })),
      `TRADE24HR-${market}`
    );
    SignalingManager.getInstance().sendMessage({
      method: "SUBSCRIBE",
      params: [`trade24hr@${market}`],
    });

    return () => {
      SignalingManager.getInstance().deRegisterCallback(
        "trade24hr",
        `TRADE24HR-${market}`
      );
      SignalingManager.getInstance().sendMessage({
        method: "UNSUBSCRIBE",
        params: [`trade24hr@${market}`],
      });
    };
  }, [market]);

  const priceChange = Number(ticker?.priceChange || 0);
  const priceChangePercent = Number(ticker?.priceChangePercent || 0);

  return (
    <div>
      <div className="flex items-center flex-row relative w-full overflow-hidden border-b border-slate-800">
        <div className="flex items-center justify-between flex-row no-scrollbar overflow-auto pr-4">
          <TickeR market={market} />
          <div className="flex items-center flex-row space-x-8 pl-4">
            {/* Last Price */}
            <div className="flex flex-col h-full justify-center">
              <p className="font-medium tabular-nums text-md text-green-500">
                ₹{Number(ticker?.lastPrice || 0).toFixed(2)}
              </p>
              <p className="font-medium text-sm tabular-nums text-gray-400">
                ₹{Number(ticker?.lastPrice || 0).toFixed(2)}
              </p>
            </div>

            {/* 24H Change */}
            <div className="flex flex-col">
              <p className="font-medium text-xs text-slate-400">24H Change</p>
              <p
                className={`text-sm font-medium tabular-nums leading-5 ${
                  priceChange > 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {priceChange > 0 ? "+" : ""}
                ₹{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
              </p>
            </div>

            {/* 24H High */}
            <div className="flex flex-col">
              <p className="font-medium text-xs text-slate-400">24H High</p>
              <p className="text-sm font-medium tabular-nums leading-5">
                ₹{Number(ticker?.high || 0).toFixed(2)}
              </p>
            </div>

            {/* 24H Low */}
            <div className="flex flex-col">
              <p className="font-medium text-xs text-slate-400">24H Low</p>
              <p className="text-sm font-medium tabular-nums leading-5">
                ₹{Number(ticker?.low || 0).toFixed(2)}
              </p>
            </div>

            {/* 24H Volume */}
            <button
              type="button"
              className="font-medium transition-opacity hover:opacity-80 hover:cursor-pointer text-base text-left"
              data-rac=""
            >
              <div className="flex flex-col">
                <p className="font-medium text-xs text-slate-400">24H Volume</p>
                <p className="mt-1 text-sm font-medium tabular-nums leading-5">
                  {Number(ticker?.quoteVolume || 0).toFixed(2)}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function TickeR({ market }: { market: string }) {
  return (
    <div className="flex h-[60px] shrink-0 space-x-4">
      <div className="flex flex-row relative ml-2 -mr-4"></div>
      <button type="button" className="react-aria-Button" data-rac="">
        <div className="flex items-center justify-between flex-row cursor-pointer rounded-lg p-3 hover:opacity-80">
          <div className="flex items-center flex-row gap-2">
            <div className="flex flex-row relative">
              <p className="font-medium text-sm">
                {market.replace("_", " / ")}
              </p>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
