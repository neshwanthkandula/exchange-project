"use client";
import { useState } from "react";
import { MarketBar } from "@/app/components/MarketBar";
import { SwapUI } from "@/app/components/SwapUI";
import { TradeView } from "@/app/components/TradeView";
import { Depth } from "@/app/components/depth/depth";
import { useParams } from "next/navigation";
import { Trades } from "@/app/components/Trades";
import OpenBook from "@/app/components/Openbook";

export default function Page() {
  let { market } = useParams();
  const [tab, setTab] = useState<"book" | "trades" | "open">("book"); // ✅ added "open"

  return (
    <div className="flex flex-row flex-1">
      <div className="flex flex-col flex-1">
        <MarketBar market={market as string} />
        <div className="flex flex-row h-[620px] border-y border-slate-800 gap-2">
          <div className="flex flex-col flex-1">
            <TradeView market={market as string} />
          </div>

          <div className="w-[1px] flex-col border-slate-800 border-l gap-2"></div>

          {/* Sidebar with 3 toggle buttons */}
          <div className="flex flex-col w-[250px] overflow-hidden">
            <div className="flex flex-row border-b border-slate-800">
              <button
                className={`flex-1 p-2 text-sm ${
                  tab === "book" ? "bg-slate-800" : "bg-slate-900"
                }`}
                onClick={() => setTab("book")}
              >
                Book
              </button>
              <button
                className={`flex-1 p-2 text-sm ${
                  tab === "trades" ? "bg-slate-800" : "bg-slate-900"
                }`}
                onClick={() => setTab("trades")}
              >
                Trades
              </button>
              <button
                className={`flex-1 p-2 text-sm ${
                  tab === "open" ? "bg-slate-800" : "bg-slate-900"
                }`}
                onClick={() => setTab("open")}
              >
                Open
              </button>
            </div>

            {/* Conditionally render content */}
            <div className="flex-1 overflow-auto">
              {tab === "book" && <Depth market={market as string} />}
              {tab === "trades" && (
                <Trades market={market as string} active={tab === "trades"} />
              )}
              {tab === "open" && (
                <OpenBook market={market as string} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="w-[1px] flex-col border-slate-800 border-l gap-2"></div>

      <div>
        <div className="flex flex-col w-[250px]">
          <SwapUI market={market as string} />
        </div>
      </div>
    </div>
  );
}
