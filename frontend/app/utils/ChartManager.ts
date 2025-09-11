import {
  ColorType,
  createChart as createLightWeightChart,
  CrosshairMode,
  ISeriesApi,
  UTCTimestamp,
} from "lightweight-charts";

type OhlcData = {
  time: UTCTimestamp;
  open: number;
  high: number;
  low: number;
  close: number;
};

export class ChartManager {
  private candleSeries: ISeriesApi<"Candlestick">;
  private chart: any;
  private lastUpdateTime: number | null = null; // in seconds

  constructor(
    ref: HTMLElement,
    initialData: OhlcData[],
    layout: { background: string; color: string }
  ) {
    const chart = createLightWeightChart(ref, {
      autoSize: true,
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { visible: true, entireTextOnly: true },
      grid: {
        horzLines: { visible: false },
        vertLines: { visible: false },
      },
      layout: {
        background: { type: ColorType.Solid, color: layout.background },
        textColor: layout.color,
      },
    });

    this.chart = chart;
    this.candleSeries = chart.addCandlestickSeries();

    this.candleSeries.setData(initialData);

    if (initialData.length > 0) {
      this.lastUpdateTime = initialData[initialData.length - 1].time as number;
    }
  }

  public update(candle: OhlcData) {
    if (!this.lastUpdateTime) {
      this.lastUpdateTime = candle.time as number;
    }

    if (candle.time > this.lastUpdateTime) {
      // ✅ new candle
      this.lastUpdateTime = candle.time as number;
    }
    // ✅ always update (new or same candle)
    this.candleSeries.update(candle);
  }

  public destroy() {
    this.chart.remove();
  }
}
