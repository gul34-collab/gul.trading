import React, { useState, useEffect } from "react";
import { Search, X, TrendingUp, TrendingDown, Star } from "lucide-react";
import { useTrading } from "../../context/TradingContext";
import { formatPrice, formatPercent } from "../../utils/formatters";

export function CryptoSelectorModal({ isOpen, onClose }) {
  const { markets, selectSymbol, activeSymbol, toggleWatchlist, isWatchlisted } = useTrading();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = markets.filter(
    (m) =>
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.symbol.toLowerCase().includes(query.toLowerCase()) ||
      m.base_asset.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700/90 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Modal Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-slate-800 bg-slate-950/60 gap-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crypto pair (e.g. BTC, ETH, SOL)..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List of cryptos */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching assets found
            </div>
          ) : (
            filtered.map((asset) => {
              const isPositive = asset.change_24h_percent >= 0;
              const isSelected = asset.symbol === activeSymbol;
              const watchlisted = isWatchlisted(asset.symbol);

              return (
                <div
                  key={asset.symbol}
                  onClick={() => {
                    selectSymbol(asset.symbol);
                    onClose();
                  }}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? "bg-sky-500/10 border border-sky-500/30"
                      : "hover:bg-slate-800/50 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-white">
                      {asset.base_asset.slice(0, 3)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white">{asset.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {asset.base_asset}/USDT
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Vol: ${(asset.quote_volume_24h / 1_000_000).toFixed(1)}M
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-xs text-white font-mono">
                        {formatPrice(asset.price)}
                      </div>
                      <div
                        className={`text-[11px] font-medium flex items-center justify-end gap-0.5 ${
                          isPositive ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isPositive ? "+" : ""}
                        {formatPercent(asset.change_24h_percent)}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWatchlist(asset.symbol);
                      }}
                      className={`p-1.5 rounded-lg hover:bg-slate-700/60 transition-colors ${
                        watchlisted ? "text-amber-400" : "text-slate-600 hover:text-slate-400"
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
