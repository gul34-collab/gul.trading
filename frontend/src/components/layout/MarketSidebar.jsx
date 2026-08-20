import React from "react";
import { TrendingUp, TrendingDown, Star, ArrowRight, Activity, Zap } from "lucide-react";
import { useTrading } from "../../context/TradingContext";
import { formatPrice, formatPercent } from "../../utils/formatters";

export function MarketSidebar({ onAnalyzeAsset }) {
  const { allMarkets, activeSymbol, selectSymbol, loadingMarkets } = useTrading();

  const watchlistSymbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"];

  const watchlistItems = watchlistSymbols.map((sym) => {
    const found = (allMarkets || []).find((m) => m.symbol === sym);
    if (found) return found;
    const base = sym.replace("USDT", "");
    return {
      symbol: sym,
      base_asset: base,
      name: base,
      price: 0,
      change_24h_percent: 0,
    };
  });

  return (
    <div className="w-full bg-[#0F141E] border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Watchlist
            </h3>
            <span className="text-[10px] text-slate-400">Live Market Feed</span>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
          5 Assets
        </span>
      </div>

      <div className="space-y-2">
        {watchlistItems.map((asset) => {
          const isSelected = activeSymbol === asset.symbol;
          const isPos = asset.change_24h_percent >= 0;

          return (
            <div
              key={asset.symbol}
              onClick={() => selectSymbol(asset.symbol)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                isSelected
                  ? "bg-sky-500/10 border-sky-500/30 shadow-inner"
                  : "bg-slate-900/60 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[11px] text-white">
                  {asset.base_asset ? asset.base_asset.slice(0, 3) : "CRY"}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs text-white truncate flex items-center gap-1">
                    {asset.base_asset}/USDT
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{asset.name}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono text-xs font-semibold text-slate-200">
                  {asset.price ? formatPrice(asset.price) : "--"}
                </div>
                <div
                  className={`text-[10px] font-medium flex items-center justify-end gap-0.5 ${
                    isPos ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isPos ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                  {formatPercent(asset.change_24h_percent)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Button to Prompt AI */}
      <div className="pt-2 border-t border-slate-800/80">
        <button
          onClick={() => onAnalyzeAsset && onAnalyzeAsset(`Analyze ${activeSymbol}`)}
          className="w-full py-2.5 px-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-400 hover:text-sky-300 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm group"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Ask AI to Analyze {activeSymbol.replace("USDT", "")}</span>
          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
