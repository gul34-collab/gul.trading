import React from "react";
import { Activity, TrendingUp, Layers, ShieldCheck, Compass, Sparkles } from "lucide-react";
import { useTrading } from "../../context/TradingContext";
import { formatPrice } from "../../utils/formatters";
import { Badge, Skeleton } from "../ui/Badge";
import { AIAnalysisPanel } from "../dashboard/AIAnalysisPanel";
import { TechnicalIndicatorsPanel } from "../dashboard/TechnicalIndicatorsPanel";

export function AnalysisPage({ onAnalyzeInChat }) {
  const { activeSymbol, analysis, loadingAnalysis } = useTrading();

  if (loadingAnalysis || !analysis) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const { levels, trend, trend_strength } = analysis;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-950/90 border border-slate-800/80 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-bold text-white">Technical Analysis: {activeSymbol}</h1>
            <Badge variant={trend === "Bullish" ? "bullish" : trend === "Bearish" ? "bearish" : "neutral"}>
              {trend} ({trend_strength})
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Algorithmic indicator matrix, moving averages, and support/resistance mapping
          </p>
        </div>

        <button
          onClick={() => onAnalyzeInChat && onAnalyzeInChat(`Give me a detailed technical analysis of ${activeSymbol}`)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-500 hover:bg-sky-400 rounded-xl transition-all shadow-md shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          Ask Gul Trade AI
        </button>
      </div>

      {/* AI Intelligence Summary Panel */}
      <AIAnalysisPanel
        analysis={analysis}
        loading={loadingAnalysis}
        onOpenChat={onAnalyzeInChat}
        symbol={activeSymbol}
      />

      {/* Indicator Gauges */}
      <TechnicalIndicatorsPanel analysis={analysis} loading={loadingAnalysis} />

      {/* Support & Resistance Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Support Levels */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-sm">
          <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4" />
            Support Levels (Defensive Floors)
          </h3>
          <div className="space-y-2">
            {(levels.support_levels || []).map((s, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    S{idx + 1}
                  </span>
                  <span className="text-xs text-slate-300">
                    {idx === 0 ? "Primary Support" : `Support Level ${idx + 1}`}
                  </span>
                </div>
                <span className="text-sm font-bold text-white font-mono">{formatPrice(s)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Resistance Levels */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-sm">
          <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4" />
            Resistance Levels (Ceiling Barriers)
          </h3>
          <div className="space-y-2">
            {(levels.resistance_levels || []).map((r, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    R{idx + 1}
                  </span>
                  <span className="text-xs text-slate-300">
                    {idx === 0 ? "Primary Resistance" : `Resistance Level ${idx + 1}`}
                  </span>
                </div>
                <span className="text-sm font-bold text-white font-mono">{formatPrice(r)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
