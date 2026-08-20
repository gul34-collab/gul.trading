import React from "react";
import { Sparkles, Shield, Target, Compass, Zap, Flame, AlertTriangle, ChevronRight, Activity } from "lucide-react";
import { Badge, Skeleton } from "../ui/Badge";
import { formatPrice } from "../../utils/formatters";

export function AIAnalysisPanel({ analysis, loading, onOpenChat, symbol }) {
  if (loading || !analysis) {
    return (
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
        <Skeleton className="h-6 w-48 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  const {
    trend,
    trend_strength,
    sentiment_score,
    sentiment_label,
    momentum,
    volatility,
    levels,
    summary,
    signals = [],
    disclaimer,
    indicators,
  } = analysis;

  const trendVariant = trend === "Bullish" ? "bullish" : trend === "Bearish" ? "bearish" : "neutral";

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/80 to-slate-950/80 border border-slate-800/80 backdrop-blur-md shadow-lg h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 border border-sky-500/30 text-sky-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              AI Market Intelligence
              <Badge variant={trendVariant} size="sm">
                {trend} ({trend_strength})
              </Badge>
            </h3>
            <p className="text-xs text-slate-400">Real-time quantitative evaluation</p>
          </div>
        </div>

        {onOpenChat && (
          <button
            onClick={() => onOpenChat(`Analyze ${symbol}`)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 rounded-lg transition-all"
          >
            Ask AI
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Grid of Key AI Metrics */}
      <div className="grid grid-cols-2 gap-2.5 mb-4">
        {/* 1. Market Trend */}
        <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span>Market Trend</span>
          </div>
          <div className="text-sm font-bold text-white">{trend}</div>
          <div className="text-[11px] text-slate-500">{trend_strength} Confidence</div>
        </div>

        {/* 2. Sentiment Score */}
        <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Sentiment</span>
          </div>
          <div className="text-sm font-bold text-white">{sentiment_score} / 100</div>
          <div className="text-[11px] text-slate-500 truncate">{sentiment_label}</div>
        </div>

        {/* 3. Momentum */}
        <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>Momentum</span>
          </div>
          <div className="text-sm font-bold text-white truncate">{momentum}</div>
          <div className="text-[11px] text-slate-500">14D ROC + MACD</div>
        </div>

        {/* 4. Volatility */}
        <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Volatility</span>
          </div>
          <div className="text-sm font-bold text-white">{volatility}</div>
          <div className="text-[11px] text-slate-500">ATR {indicators && indicators.atr_14}</div>
        </div>

        {/* 5. Primary Support */}
        <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Support</span>
          </div>
          <div className="text-sm font-bold text-emerald-400 font-mono">
            {formatPrice(levels.primary_support)}
          </div>
          <div className="text-[11px] text-slate-500">Floor Level</div>
        </div>

        {/* 6. Primary Resistance */}
        <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Target className="w-3.5 h-3.5 text-rose-400" />
            <span>Resistance</span>
          </div>
          <div className="text-sm font-bold text-rose-400 font-mono">
            {formatPrice(levels.primary_resistance)}
          </div>
          <div className="text-[11px] text-slate-500">Ceiling Level</div>
        </div>
      </div>

      {/* AI Summary Box */}
      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 mb-3">
        <div className="text-xs font-semibold text-sky-400 mb-1 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          AI Summary
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{summary}</p>

        {/* Dynamic Signals Tag Cloud */}
        {signals.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-slate-800/40">
            {signals.map((sig, i) => (
              <span
                key={i}
                className={`text-[11px] px-2 py-0.5 rounded-md font-medium border ${
                  sig.type === "bullish"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : sig.type === "bearish"
                    ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    : "bg-slate-800/50 text-slate-400 border-slate-700/40"
                }`}
              >
                {sig.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Risk Disclaimer */}
      <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/10 text-[11px] text-slate-400">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong className="text-amber-400">Risk Notice:</strong>{" "}
          {disclaimer || "Educational and informational purpose only. Not financial advice."}
        </span>
      </div>
    </div>
  );
}
