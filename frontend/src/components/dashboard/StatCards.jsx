import React from "react";
import { TrendingUp, TrendingDown, DollarSign, Activity, BarChart2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { formatPrice, formatPercent, formatNumber } from "../../utils/formatters";
import { Skeleton } from "../ui/Badge";

export function StatCards({ ticker, loading }) {
  if (loading || !ticker) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-7 w-28 mb-1" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  const isPositive = ticker.change_24h_percent >= 0;

  const cards = [
    {
      title: "Current Price",
      value: formatPrice(ticker.price),
      subtext: `${ticker.base_asset}/USDT`,
      icon: DollarSign,
      iconColor: "text-sky-400 bg-sky-500/10 border-sky-500/20",
      changeText: formatPercent(ticker.change_24h_percent),
      isPositive: isPositive,
    },
    {
      title: "24h Change",
      value: (isPositive ? "+" : "") + formatPrice(ticker.change_24h),
      subtext: formatPercent(ticker.change_24h_percent),
      icon: isPositive ? TrendingUp : TrendingDown,
      iconColor: isPositive
        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
        : "text-rose-400 bg-rose-500/10 border-rose-500/20",
      isPositive: isPositive,
    },
    {
      title: "24h High",
      value: formatPrice(ticker.high_24h),
      subtext: "Peak Resistance",
      icon: ArrowUpRight,
      iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "24h Low",
      value: formatPrice(ticker.low_24h),
      subtext: "Defensive Floor",
      icon: ArrowDownRight,
      iconColor: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    },
    {
      title: "24h Volume",
      value: formatNumber(ticker.quote_volume_24h || ticker.volume_24h * ticker.price),
      subtext: `${ticker.base_asset} traded`,
      icon: BarChart2,
      iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="group relative p-4 rounded-xl bg-slate-900/60 hover:bg-slate-900/80 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-200 backdrop-blur-sm shadow-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">{card.title}</span>
              <div className={`p-1.5 rounded-lg border ${card.iconColor}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-white group-hover:text-sky-300 transition-colors truncate">
                {card.value}
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-slate-500 truncate">{card.subtext}</span>
              {card.changeText && (
                <span className={`font-medium ml-1 ${card.isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                  {card.changeText}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
