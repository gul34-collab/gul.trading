import React from "react";
import {
  LayoutDashboard,
  Bot,
  TrendingUp,
  Star,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  LineChart,
} from "lucide-react";
import { useTrading } from "../../context/TradingContext";

export function Sidebar({ collapsed, setCollapsed, onOpenSettings }) {
  const { activeTab, setActiveTab, watchlist } = useTrading();

  const navItems = [
    { id: "dashboard", label: "Home / AI Agent", icon: LayoutDashboard },
    { id: "chat", label: "AI Trading Chat", icon: Bot, badge: "Qwen" },
    { id: "markets", label: "Markets", icon: TrendingUp },
    { id: "analysis", label: "Analysis", icon: Activity },
    { id: "watchlist", label: "Watchlist", icon: Star, count: watchlist.length },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col justify-between bg-[#0B0E14] border-r border-slate-800/80 backdrop-blur-xl transition-all duration-300 z-40 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Top Section: Brand Logo */}
      <div>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/80">
          <div
            className="flex items-center gap-3 overflow-hidden cursor-pointer"
            onClick={() => setActiveTab("dashboard")}
          >
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center font-bold text-sky-400 shrink-0">
              <LineChart className="w-4 h-4" />
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-base tracking-tight text-white">
                  Gul Trade
                </span>
                <span className="text-[9px] font-semibold text-slate-400 tracking-wider truncate">
                  AI-Powered Trading Intelligence
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-850 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation links */}
        <div className="p-3 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 group relative ${
                  isActive
                    ? "bg-sky-500/10 text-sky-400 border border-sky-500/30 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent"
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? "text-sky-400" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                />

                {!collapsed && (
                  <div className="flex-1 flex items-center justify-between">
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                        {item.badge}
                      </span>
                    )}
                    {item.count !== undefined && item.count > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-800 text-amber-400 border border-slate-700">
                        {item.count}
                      </span>
                    )}
                  </div>
                )}

                {/* Active left indicator bar */}
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-sky-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Section: Settings & AI Intelligence Badge */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 transition-colors"
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </button>

        {!collapsed && (
          <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-sky-400 font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>Qwen Model Engine</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              Qwen/Qwen3.8-2.4T-A95B with live indicator calculation.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
