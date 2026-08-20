import React, { useState, useMemo, useRef } from "react";
import { Activity } from "lucide-react";
import { formatPrice } from "../../utils/formatters";
import { Skeleton } from "../ui/Badge";

const TIMEFRAMES = [
  { label: "1H", value: "1h" },
  { label: "4H", value: "4h" },
  { label: "1D", value: "1d" },
  { label: "1W", value: "1w" },
  { label: "1M", value: "1m" },
];

export function PriceChart({
  symbol = "BTCUSDT",
  history = [],
  loading = false,
  timeframe = "1d",
  setTimeframe,
}) {
  const [chartMode, setChartMode] = useState("candlestick");
  const [showEMA, setShowEMA] = useState(true);
  const [hoveredCandle, setHoveredCandle] = useState(null);
  const containerRef = useRef(null);

  const chartData = useMemo(() => {
    if (!history || history.length === 0) return null;

    let minPrice = Infinity;
    let maxPrice = -Infinity;
    let maxVolume = 0;

    history.forEach((c) => {
      if (c.low < minPrice) minPrice = c.low;
      if (c.high > maxPrice) maxPrice = c.high;
      if (c.volume > maxVolume) maxVolume = c.volume;
    });

    const pricePadding = (maxPrice - minPrice) * 0.05 || 1;
    minPrice = Math.max(0, minPrice - pricePadding);
    maxPrice = maxPrice + pricePadding;

    return {
      candles: history,
      minPrice,
      maxPrice,
      priceRange: maxPrice - minPrice,
      maxVolume: maxVolume || 1,
    };
  }, [history]);

  const emaData = useMemo(() => {
    if (!history || history.length < 20) return { ema20: [], ema50: [] };

    const calculateEMA = (period) => {
      const k = 2 / (period + 1);
      let ema = history[0].close;
      return history.map((c, i) => {
        if (i === 0) return ema;
        ema = c.close * k + ema * (1 - k);
        return ema;
      });
    };

    return { ema20: calculateEMA(20), ema50: calculateEMA(50) };
  }, [history]);

  if (loading || !chartData) {
    return (
      <div className="h-[420px] p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col justify-between backdrop-blur-sm">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <Activity className="w-8 h-8 animate-pulse text-sky-400" />
            <span className="text-xs">Loading market candles...</span>
          </div>
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  const { candles, minPrice, maxPrice, priceRange, maxVolume } = chartData;
  const width = 800;
  const height = 320;
  const volHeight = 50;
  const priceHeight = height - volHeight;

  const getX = (idx) => (idx / Math.max(candles.length - 1, 1)) * (width - 60) + 10;
  const getY = (val) => priceHeight - ((val - minPrice) / (priceRange || 1)) * (priceHeight - 20) - 10;
  const getVolY = (vol) => height - (vol / maxVolume) * volHeight;

  const candleWidth = Math.max(2, Math.min(8, (width - 80) / candles.length - 1.5));

  const areaPoints = candles.map((c, i) => `${getX(i)},${getY(c.close)}`);
  const areaPath = `M ${areaPoints.join(" L ")}`;
  const areaFilled = `${areaPath} L ${getX(candles.length - 1)},${priceHeight} L ${getX(0)},${priceHeight} Z`;

  const ema20Path = emaData.ema20.length
    ? `M ${emaData.ema20.map((val, i) => `${getX(i)},${getY(val)}`).join(" L ")}`
    : "";
  const ema50Path = emaData.ema50.length
    ? `M ${emaData.ema50.map((val, i) => `${getX(i)},${getY(val)}`).join(" L ")}`
    : "";

  const activeCandle = hoveredCandle || candles[candles.length - 1];
  const isUp = activeCandle ? activeCandle.close >= activeCandle.open : true;

  const hoveredIdx = hoveredCandle ? candles.indexOf(hoveredCandle) : -1;

  return (
    <div ref={containerRef} className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur-md shadow-lg flex flex-col">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-white">{symbol}</span>
            <span className="text-xs text-slate-400">Price Chart</span>
          </div>

          {activeCandle && (
            <div className="hidden md:flex items-center gap-3 text-xs">
              <span className="text-slate-500">O: <strong className="text-slate-300">{formatPrice(activeCandle.open)}</strong></span>
              <span className="text-slate-500">H: <strong className="text-slate-300">{formatPrice(activeCandle.high)}</strong></span>
              <span className="text-slate-500">L: <strong className="text-slate-300">{formatPrice(activeCandle.low)}</strong></span>
              <span className="text-slate-500">C: <strong className={isUp ? "text-emerald-400" : "text-rose-400"}>{formatPrice(activeCandle.close)}</strong></span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Chart Type Toggle */}
          <div className="flex p-0.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <button
              onClick={() => setChartMode("candlestick")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                chartMode === "candlestick" ? "bg-sky-500 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Candles
            </button>
            <button
              onClick={() => setChartMode("area")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                chartMode === "area" ? "bg-sky-500 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Area
            </button>
          </div>

          {/* Timeframe selector */}
          <div className="flex p-0.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setTimeframe && setTimeframe(tf.value)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  timeframe.toLowerCase() === tf.value
                    ? "bg-slate-700 text-sky-400 font-semibold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowEMA(!showEMA)}
            className={`px-2 py-1 text-xs font-medium rounded-lg border transition-all ${
              showEMA
                ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                : "bg-slate-800/40 text-slate-400 border-slate-700/50"
            }`}
          >
            EMA
          </button>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative w-full mt-2 select-none" style={{ height: "320px" }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
          onMouseLeave={() => setHoveredCandle(null)}
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.35" />
              <stop offset="85%" stopColor="#0EA5E9" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid */}
          {[0.2, 0.4, 0.6, 0.8].map((pct, i) => {
            const y = priceHeight * pct;
            const priceVal = maxPrice - priceRange * pct;
            return (
              <g key={i}>
                <line x1="10" y1={y} x2={width - 50} y2={y} stroke="#1E293B" strokeDasharray="4 4" strokeWidth="1" />
                <text x={width - 45} y={y + 3} fill="#64748B" fontSize="10" fontFamily="monospace">
                  {formatPrice(priceVal)}
                </text>
              </g>
            );
          })}

          {/* Volume separator line */}
          <line x1="10" y1={priceHeight} x2={width - 10} y2={priceHeight} stroke="#1E293B" strokeWidth="1" />

          {/* Volume Bars */}
          {candles.map((c, i) => {
            const x = getX(i);
            const y = getVolY(c.volume);
            const barH = height - y;
            const isGreen = c.close >= c.open;
            return (
              <rect
                key={`vol-${i}`}
                x={x - candleWidth / 2}
                y={y}
                width={candleWidth}
                height={Math.max(1, barH)}
                fill={isGreen ? "rgba(16,185,129,0.3)" : "rgba(244,63,94,0.3)"}
              />
            );
          })}

          {/* Area Mode */}
          {chartMode === "area" && (
            <>
              <path d={areaFilled} fill="url(#areaGrad)" />
              <path d={areaPath} fill="none" stroke="#0EA5E9" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}

          {/* Candlestick Mode */}
          {chartMode === "candlestick" && candles.map((c, i) => {
            const x = getX(i);
            const yOpen = getY(c.open);
            const yClose = getY(c.close);
            const yHigh = getY(c.high);
            const yLow = getY(c.low);
            const isGreen = c.close >= c.open;
            const color = isGreen ? "#10B981" : "#F43F5E";
            const bodyY = Math.min(yOpen, yClose);
            const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));

            return (
              <g key={`c-${i}`}>
                <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={color} strokeWidth="1.25" />
                <rect x={x - candleWidth / 2} y={bodyY} width={candleWidth} height={bodyH} fill={color} rx="1" />
              </g>
            );
          })}

          {/* EMA Overlays */}
          {showEMA && ema20Path && (
            <path d={ema20Path} fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="2 1" />
          )}
          {showEMA && ema50Path && (
            <path d={ema50Path} fill="none" stroke="#A855F7" strokeWidth="1.5" />
          )}

          {/* Hover Hitboxes */}
          {candles.map((c, i) => (
            <rect
              key={`hit-${i}`}
              x={getX(i) - (width / candles.length) / 2}
              y="0"
              width={width / candles.length}
              height={height}
              fill="transparent"
              onMouseEnter={() => setHoveredCandle(c)}
              className="cursor-crosshair"
            />
          ))}

          {/* Crosshair when hovered */}
          {hoveredCandle && hoveredIdx >= 0 && (
            <g>
              <line
                x1={getX(hoveredIdx)} y1="0"
                x2={getX(hoveredIdx)} y2={height}
                stroke="#38BDF8" strokeDasharray="2 2" strokeWidth="1" opacity="0.75"
              />
              <circle
                cx={getX(hoveredIdx)} cy={getY(hoveredCandle.close)}
                r="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between pt-3 mt-1 border-t border-slate-800/60 text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span>
            <span>Bullish</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block"></span>
            <span>Bearish</span>
          </div>
          {showEMA && (
            <>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-amber-400 inline-block"></span>
                <span>EMA 20</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-purple-400 inline-block"></span>
                <span>EMA 50</span>
              </div>
            </>
          )}
        </div>
        <div className="text-slate-500 text-[10px]">
          {candles.length > 0 && `${candles[0].date_str || ""} → ${candles[candles.length - 1].date_str || ""}`}
        </div>
      </div>
    </div>
  );
}
