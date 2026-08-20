import React from "react";
import { Sparkles, TrendingUp, HelpCircle, Layers, Activity, Zap, Compass } from "lucide-react";

export function SuggestedPrompts({ onSelectPrompt, activeSymbol = "BTC" }) {
  const prompts = [
    { label: "Analyze BTC", query: "Analyze BTC", icon: TrendingUp },
    { label: "Analyze ETH", query: "Analyze ETH", icon: Zap },
    { label: "What's the market trend?", query: "What is the BTC trend and overall market condition?", icon: Compass },
    { label: "Explain RSI", query: "Explain RSI and how to interpret overbought and oversold levels in trading", icon: HelpCircle },
    { label: "Explain MACD", query: "Explain MACD and what MACD crossovers indicate", icon: Activity },
    { label: "BTC vs ETH", query: "Compare BTC and ETH current technical setup and relative strength", icon: Layers },
    { label: "Support & Resistance", query: "How does support and resistance work in cryptocurrency markets?", icon: HelpCircle },
    { label: "Analyze trading strategy", query: "What is a disciplined risk management strategy for day trading crypto?", icon: Sparkles },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
      {prompts.map((p, idx) => {
        const Icon = p.icon;
        return (
          <button
            key={idx}
            onClick={() => onSelectPrompt(p.query)}
            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-left transition-all duration-150 group shadow-sm"
          >
            <div className="p-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 group-hover:text-sky-300 shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-medium text-slate-300 group-hover:text-white line-clamp-1">
              {p.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
