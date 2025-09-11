import React from "react";
import Link from "next/link";
import { getTickers } from "../utils/httpClient";
import { props } from "../utils/types";

export default async function Page() {
  const tickers: props[] = await getTickers();

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-100">Markets</h1>

      {/* table header */}
      <div className="grid grid-cols-4 gap-4 font-semibold text-gray-400 border-b border-gray-700 pb-3">
        <span>Market</span>
        <span>Price (INR)</span>
        <span>Volume</span>
        <span>Last Trade</span>
      </div>

      {tickers.map((t, i) => (
        <Link
          key={i}
          href={`/trade/${t.market}`}
          className="grid grid-cols-4 gap-4 items-center py-4 border-b border-gray-800 hover:bg-gray-800/50 transition rounded-lg"
        >
          <span className="font-medium text-gray-200">{t.market}</span>
          <span
            className={`font-bold ${
              t.f ? "text-green-400" : "text-red-400"
            }`}
          >
            ₹{t.price.toLocaleString()}
          </span>
          <span
            className={`font-semibold ${
              t.f ? "text-green-400" : "text-red-400"
            }`}
          >
            {t.volume.toLocaleString()}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs w-fit ${
              t.f ? "bg-green-900/40 text-green-400" : "bg-red-900/40 text-red-400"
            }`}
          >
            {t.f ? "Buy" : "Sell"}
          </span>
        </Link>
      ))}
    </div>
  );
}
