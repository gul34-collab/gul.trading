import React from "react";
import { Activity, TrendingUp, TrendingDown, Layers } from "lucide-react";
import { Badge, Skeleton } from "../ui/Badge";
import { formatPrice } from "../../utils/formatters";

export function TechnicalIndicatorsPanel({ analysis, loading }) {
  if (loading || !analysis || !analysis.indicators) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
            <Skeleton className="h-4 w-24 mb-3" />
            <Skeleton className="h-8 w-32 mb-2" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
    );
  }

  const { indicators, current_price } = analysis;
  const { rsi, macd, emas, bollinger } = indicators;

  // RSI status color
  const rsiVariant =
    rsi.value >= 70 ? "amber" : rsi.value <= 30 ? "purple" : rsi.value >= 50 ? "bullish" : "bearish";

  // MACD status
  const isMacdBullish = macd.histogram > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* 1. RSI Card */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            RSI (14)
          </span>
          <Badge variant={rsiVariant} size="sm">
            {rsi.status}
          </Badge>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{rsi.value}</span>
          <span className="text-xs text-slate-500">/ 100</span>
        </div>

        {/* RSI Meter Bar */}
        <div className="mt-3">
          <div className="relative w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                rsi.value >= 70
                  ? "bg-amber-400"
                  : rsi.value <= 30
                  ? "bg-purple-400"
                  : rsi.value >= 50
                  ? "bg-emerald-400"
                  : "bg-rose-400"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, rsi.value))}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
            <span>30</span>
            <span>50</span>
            <span>70</span>
          </div>
        </div>
      </div>

      {/* 2. MACD Card */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            MACD (12, 26, 9)
          </span>
          <Badge variant={isMacdBullish ? "bullish" : "bearish"} size="sm">
            {isMacdBullish ? "Bullish" : "Bearish"}
          </Badge>
        </div>

        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-bold tracking-tight ${isMacdBullish ? "text-emerald-400" : "text-rose-400"}`}>
            {macd.histogram > 0 ? `+${macd.histogram}` : macd.histogram}
          </span>
          <span className="text-xs text-slate-500">Hist</span>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-slate-400 pt-1 border-t border-slate-800/50">
          <div>
            <span className="text-slate-500 text-[10px]">MACD:</span>{" "}
            <span className="font-mono text-slate-300">{macd.macd}</span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px]">Signal:</span>{" "}
            <span className="font-mono text-slate-300">{macd.signal}</span>
          </div>
        </div>
      </div>

      {/* 3. Moving Averages */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            EMAs Alignment
          </span>
          <Badge
            variant={emas.ema20 && current_price > emas.ema20 ? "bullish" : "bearish"}
            size="sm"
          >
            {emas.ema20 && current_price > emas.ema20 ? "Above EMA 20" : "Below EMA 20"}
          </Badge>
        </div>

        <div className="space-y-1 mt-1 text-xs">
          <div className="flex justify-between items-center py-0.5">
            <span className="text-amber-400 font-medium">EMA 20:</span>
            <span className="font-mono text-slate-200">{formatPrice(emas.ema20)}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-purple-400 font-medium">EMA 50:</span>
            <span className="font-mono text-slate-200">{formatPrice(emas.ema50)}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-sky-400 font-medium">EMA 200:</span>
            <span className="font-mono text-slate-200">{formatPrice(emas.ema200)}</span>
          </div>
        </div>
      </div>

      {/* 4. Bollinger Bands & Volatility */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-indigo-400" />
            Bollinger Bands
          </span>
          <Badge variant="blue" size="sm">
            {analysis.volatility} Vol
          </Badge>
        </div>

        <div className="space-y-1 mt-1 text-xs">
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400">Upper:</span>
            <span className="font-mono text-slate-200">{formatPrice(bollinger.upper)}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400">Middle:</span>
            <span className="font-mono text-slate-200">{formatPrice(bollinger.middle)}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400">Lower:</span>
            <span className="font-mono text-slate-200">{formatPrice(bollinger.lower)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
