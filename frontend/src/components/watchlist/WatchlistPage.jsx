import React from "react";
import { Star, Trash2, TrendingUp, TrendingDown, Sparkles, Plus, ArrowRight } from "lucide-react";
import { useTrading } from "../../context/TradingContext";
import { formatPrice, formatPercent, formatNumber } from "../../utils/formatters";
import { Sparkline } from "../ui/Sparkline";

export function WatchlistPage({ onAnalyzeAsset }) {
  const { watchlist, markets, toggleWatchlist, selectSymbol, setActiveTab } = useTrading();

  // Match watchlisted symbols against loaded market tickers
  const watchlistedAssets = markets.filter((m) => watchlist.includes(m.symbol));

  const handleOpenChart = (sym) => {
    selectSymbol(sym);
    setActiveTab("dashboard");
  };

  const handleOpenChat = (sym) => {
    selectSymbol(sym);
    if (onAnalyzeAsset) {
      onAnalyzeAsset(sym);
    } else {
      setActiveTab("chat");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-950/90 border border-slate-800/80 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            My Asset Watchlist
            <span className="text-xs font-normal px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {watchlistedAssets.length} Saved
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Your customized portfolio of monitored crypto pairs with live price streams
          </p>
        </div>

        <button
          onClick={() => setActiveTab("markets")}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-sky-500 hover:bg-sky-400 rounded-xl transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Explore Markets
        </button>
      </div>

      {watchlistedAssets.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <Star className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Assets in Watchlist</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Browse the Markets page and click the star icon next to any cryptocurrency to track it here.
          </p>
          <button
            onClick={() => setActiveTab("markets")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 rounded-xl transition-all mt-2"
          >
            Go to Markets <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {watchlistedAssets.map((asset) => {
            const isPositive = asset.change_24h_percent >= 0;

            return (
              <div
                key={asset.symbol}
                className="group relative p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700/90 backdrop-blur-md shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-white">
                      {asset.base_asset.slice(0, 3)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white group-hover:text-sky-400 transition-colors">
                        {asset.name}
                      </h4>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {asset.base_asset}/USDT
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleWatchlist(asset.symbol)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Remove from Watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Price & Sparkline Row */}
                <div className="flex items-center justify-between py-2 my-1">
                  <div>
                    <div className="text-xl font-bold text-white font-mono">
                      {formatPrice(asset.price)}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span
                        className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                          isPositive ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-3.5 h-3.5" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5" />
                        )}
                        {formatPercent(asset.change_24h_percent)}
                      </span>
                    </div>
                  </div>

                  <div className="pl-2">
                    <Sparkline isPositive={isPositive} width={100} height={34} />
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 gap-2 py-2 text-[11px] text-slate-400 border-t border-slate-800/60 font-mono">
                  <div>
                    <span className="text-slate-500">24h High:</span> {formatPrice(asset.high_24h)}
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500">24h Vol:</span> {formatNumber(asset.quote_volume_24h, true)}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-2">
                  <button
                    onClick={() => handleOpenChart(asset.symbol)}
                    className="w-full py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 border border-slate-700/60 rounded-xl transition-all"
                  >
                    Terminal Chart
                  </button>
                  <button
                    onClick={() => handleOpenChat(asset.symbol)}
                    className="w-full flex items-center justify-center gap-1 py-1.5 text-xs font-medium text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 rounded-xl transition-all"
                  >
                    <Sparkles className="w-3 h-3" />
                    Ask AI
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
