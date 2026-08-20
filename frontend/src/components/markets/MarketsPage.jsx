import React, { useState, useMemo } from "react";
import { Search, Star, ArrowUpDown, ArrowUp, ArrowDown, Sparkles, TrendingUp, TrendingDown, ExternalLink } from "lucide-react";
import { useTrading } from "../../context/TradingContext";
import { formatPrice, formatPercent, formatNumber } from "../../utils/formatters";
import { Sparkline } from "../ui/Sparkline";
import { Badge, Skeleton } from "../ui/Badge";

export function MarketsPage({ onAnalyzeAsset }) {
  const { markets, loadingMarkets, toggleWatchlist, isWatchlisted, selectSymbol, setActiveTab } = useTrading();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("market_cap"); // "price", "change_24h_percent", "volume_24h", "market_cap"
  const [sortDirection, setSortDirection] = useState("desc"); // "asc" | "desc"

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const filteredAndSortedMarkets = useMemo(() => {
    if (!markets || markets.length === 0) return [];

    let list = markets.filter(
      (m) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.base_asset.toLowerCase().includes(searchQuery.toLowerCase())
    );

    list.sort((a, b) => {
      let aVal = a[sortField] || 0;
      let bVal = b[sortField] || 0;
      if (sortDirection === "asc") {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

    return list;
  }, [markets, searchQuery, sortField, sortDirection]);

  const handleSelectAsset = (sym) => {
    selectSymbol(sym);
    setActiveTab("dashboard");
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Search Bar */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-950/90 border border-slate-800/80 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Cryptocurrency Markets
            <span className="text-xs font-normal px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-400 border border-slate-700">
              Live Feed
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time market tickers, volumes, price actions, and AI technical analysis
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Bitcoin, ETH, SOL..."
            className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-sky-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Markets Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4 w-10">#</th>
                <th className="py-3.5 px-4">Asset</th>
                <th
                  onClick={() => handleSort("price")}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Price
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("change_24h_percent")}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1">
                    24h Change
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("high_24h")}
                  className="py-3.5 px-4 hidden md:table-cell"
                >
                  24h High / Low
                </th>
                <th
                  onClick={() => handleSort("volume_24h")}
                  className="py-3.5 px-4 hidden lg:table-cell cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1">
                    24h Volume
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("market_cap")}
                  className="py-3.5 px-4 hidden sm:table-cell cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Market Cap
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-center">7D Trend</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loadingMarkets && markets.length === 0 ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td className="py-4 px-4"><Skeleton className="h-4 w-4" /></td>
                    <td className="py-4 px-4"><Skeleton className="h-4 w-28" /></td>
                    <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="py-4 px-4"><Skeleton className="h-4 w-16" /></td>
                    <td className="py-4 px-4 hidden md:table-cell"><Skeleton className="h-4 w-24" /></td>
                    <td className="py-4 px-4 hidden lg:table-cell"><Skeleton className="h-4 w-20" /></td>
                    <td className="py-4 px-4 hidden sm:table-cell"><Skeleton className="h-4 w-20" /></td>
                    <td className="py-4 px-4"><Skeleton className="h-8 w-24 mx-auto" /></td>
                    <td className="py-4 px-4 text-right"><Skeleton className="h-7 w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredAndSortedMarkets.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-12 text-slate-500">
                    No cryptocurrency found matching "{searchQuery}"
                  </td>
                </tr>
              ) : (
                filteredAndSortedMarkets.map((asset, index) => {
                  const isPositive = asset.change_24h_percent >= 0;
                  const watchlisted = isWatchlisted(asset.symbol);

                  return (
                    <tr
                      key={asset.symbol}
                      className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                      onClick={() => handleSelectAsset(asset.symbol)}
                    >
                      {/* Watchlist star + Index */}
                      <td
                        className="py-3.5 px-4 text-slate-500"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(asset.symbol);
                        }}
                      >
                        <button
                          className={`p-1 rounded hover:bg-slate-800 transition-colors ${
                            watchlisted ? "text-amber-400" : "text-slate-600 hover:text-slate-400"
                          }`}
                          title={watchlisted ? "Remove from watchlist" : "Add to watchlist"}
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </td>

                      {/* Name & Symbol */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[11px] text-white">
                            {asset.base_asset.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-bold text-white group-hover:text-sky-400 transition-colors">
                              {asset.name}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {asset.base_asset}/USDT
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Current Price */}
                      <td className="py-3.5 px-4 font-bold text-white font-mono">
                        {formatPrice(asset.price)}
                      </td>

                      {/* 24h Change */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded text-xs ${
                            isPositive
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-rose-500/10 text-rose-400"
                          }`}
                        >
                          {isPositive ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          {formatPercent(asset.change_24h_percent)}
                        </span>
                      </td>

                      {/* High / Low */}
                      <td className="py-3.5 px-4 hidden md:table-cell font-mono text-[11px]">
                        <div className="text-slate-300">{formatPrice(asset.high_24h)}</div>
                        <div className="text-slate-500">{formatPrice(asset.low_24h)}</div>
                      </td>

                      {/* Volume */}
                      <td className="py-3.5 px-4 hidden lg:table-cell text-slate-300 font-mono">
                        {formatNumber(asset.quote_volume_24h || asset.volume_24h * asset.price)}
                      </td>

                      {/* Market Cap */}
                      <td className="py-3.5 px-4 hidden sm:table-cell text-slate-300 font-mono">
                        {formatNumber(asset.market_cap)}
                      </td>

                      {/* 7D Sparkline */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex justify-center">
                          <Sparkline isPositive={isPositive} width={90} height={28} />
                        </div>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              selectSymbol(asset.symbol);
                              setActiveTab("dashboard");
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-all"
                          >
                            Chart
                          </button>
                          <button
                            onClick={() => {
                              selectSymbol(asset.symbol);
                              if (onAnalyzeAsset) {
                                onAnalyzeAsset(asset.symbol);
                              } else {
                                setActiveTab("chat");
                              }
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 rounded-lg transition-all"
                            title="Ask AI to analyze this asset"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span className="hidden sm:inline">AI Analysis</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
