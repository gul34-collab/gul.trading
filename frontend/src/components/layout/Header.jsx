import React from "react";
import { Search, Moon, Sun, Settings, TrendingUp, TrendingDown, Sparkles } from "lucide-react";
import { useTrading } from "../../context/TradingContext";
import { useTheme } from "../../context/ThemeContext";
import { formatPrice, formatPercent } from "../../utils/formatters";

export function Header({ onOpenSearch, onOpenSettings }) {
  const { activeSymbol, ticker, backendStatus } = useTrading();
  const { isDark, toggleTheme } = useTheme();

  const isPositive = ticker ? ticker.change_24h_percent >= 0 : true;

  return (
    <header className="h-16 px-4 md:px-6 bg-[#0B0E14]/90 border-b border-slate-800/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
      {/* Left: Branding Mark & Quick Search */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 md:hidden">
          <span className="font-extrabold text-sm text-white tracking-tight">Gul Trade</span>
        </div>

        {/* Search trigger button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/70 hover:border-slate-600 text-xs text-slate-400 hover:text-slate-200 transition-all shadow-inner shrink-0"
        >
          <Search className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">Search market assets...</span>
        </button>

        {/* Active Asset Info Pill */}
        {ticker && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 min-w-0">
            <span className="font-bold text-xs text-white flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {ticker.base_asset}/USDT
            </span>
            <span className="font-mono text-xs font-semibold text-slate-200 shrink-0">
              {formatPrice(ticker.price)}
            </span>
            <span
              className={`text-[11px] font-medium flex items-center gap-0.5 shrink-0 ${
                isPositive ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {formatPercent(ticker.change_24h_percent)}
            </span>
          </div>
        )}
      </div>

      {/* Right Toolbar */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Status: AI Agent Online */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400"
          title="AI Agent Status: Active"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
          <span className="hidden sm:inline">AI Agent Online</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 border border-slate-800 transition-colors"
          title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
        </button>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 border border-slate-800 transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Gul Trade Avatar Mark */}
        <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-xs text-sky-400 shadow-sm" title="Gul Trade">
          GT
        </div>
      </div>
    </header>
  );
}
