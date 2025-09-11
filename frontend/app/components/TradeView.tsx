import { useEffect, useRef } from "react";
import { ChartManager } from "../utils/ChartManager";
import { getKlines } from "../utils/httpClient";
import { KLine } from "../utils/types";
import { SignalingManager } from "../utils/SignalingManager";
import { UTCTimestamp } from "lightweight-charts";

type OhlcData = {
  time: UTCTimestamp;
  open: number;
  high: number;
  low: number;
  close: number;
};

export function TradeView({ market }: { market: string }) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartManagerRef = useRef<ChartManager | null>(null);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      let klineData: KLine[] = [];

      try {
        klineData = await getKlines(market);
      } catch (e) {
        console.error("Failed to fetch chart data", e);
        return;
      }

      if (!chartRef.current || !isMounted) return;

      if (chartManagerRef.current) {
        chartManagerRef.current.destroy();
      }

      // ✅ normalize REST data
      const normalizedData: OhlcData[] =
        klineData
          ?.map((x) => ({
            open: parseFloat(String(x.open)),
            high: parseFloat(String(x.high)),
            low: parseFloat(String(x.low)),
            close: parseFloat(String(x.close)),
            time: Math.floor(
              (typeof x.end === "string"
                ? new Date(x.end).getTime()
                : Number(x.end)) / 1000
            ) as UTCTimestamp,
          }))
          .sort((a, b) => a.time - b.time) || [];

      const chartManager = new ChartManager(chartRef.current, normalizedData, {
        background: "#0e0f14",
        color: "white",
      });

      chartManagerRef.current = chartManager;

      // ✅ WebSocket live update
      SignalingManager.getInstance().registerCallback(
        "klines",
        (data: any) => {
          if (!data || !chartManagerRef.current) return;

          const time = Math.floor(Date.now() / 1000) as UTCTimestamp;

          chartManagerRef.current.update({
            open: parseFloat(data.o || "0"),
            high: parseFloat(data.h || "0"),
            low: parseFloat(data.l || "0"),
            close: parseFloat(data.c || "0"),
            time,
          });
        },
        `KLINES-${market}`
      );

      SignalingManager.getInstance().sendMessage({
        method: "SUBSCRIBE",
        params: [`klines@${market}`],
      });
    };

    init();

    return () => {
      console.log("🔴 Cleaning up... unsubscribing");
      isMounted = false;
      SignalingManager.getInstance().sendMessage({
        method: "UNSUBSCRIBE",
        params: [`klines@${market}`],
      });
      SignalingManager.getInstance().deRegisterCallback("klines", `KLINES-${market}`);
      chartManagerRef.current?.destroy();
    };
  }, [market]);

  return <div ref={chartRef} style={{ height: "520px", width: "100%", marginTop: 4 }} />;
}
