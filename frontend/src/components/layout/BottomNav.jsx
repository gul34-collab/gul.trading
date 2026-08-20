import React from "react";
import { LayoutDashboard, Bot, TrendingUp, Star, Activity } from "lucide-react";
import { useTrading } from "../../context/TradingContext";

export function BottomNav() {
  const { activeTab, setActiveTab, watchlist } = useTrading();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "chat", label: "Assistant", icon: Bot },
    { id: "markets", label: "Markets", icon: TrendingUp },
    { id: "watchlist", label: "Watchlist", icon: Star, count: watchlist.length },
    { id: "analysis", label: "Analysis", icon: Activity },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-950/95 border-t border-slate-800 backdrop-blur-lg z-40 flex items-center justify-around px-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl transition-all relative ${
              isActive ? "text-sky-400" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>

            {item.count !== undefined && item.count > 0 && (
              <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-400"></span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
