import React from "react";
import { X, Moon, Sun, Server, ShieldAlert, Cpu } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useTrading } from "../../context/TradingContext";

export function SettingsModal({ isOpen, onClose }) {
  const { isDark, toggleTheme } = useTheme();
  const { backendStatus } = useTrading();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-[#0F141E] border border-slate-700/90 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#121824]">
          <h3 className="text-sm font-bold text-white">Gul Trade Platform Settings</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="p-5 space-y-4 text-xs text-slate-300">
          {/* Theme Selector */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2.5">
              {isDark ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
              <div>
                <div className="font-bold text-white">Interface Theme</div>
                <div className="text-[11px] text-slate-400">Current: {isDark ? "Dark Trading Terminal" : "Light Mode"}</div>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-all border border-slate-700"
            >
              Toggle
            </button>
          </div>

          {/* Backend Diagnostics */}
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              AI Agent & Backend Status
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
              <div>
                <span className="text-slate-400">API Status:</span>{" "}
                <strong className={backendStatus.status === "online" ? "text-emerald-400" : "text-rose-400"}>
                  {backendStatus.status === "online" ? "Live Connected" : "Offline"}
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Market Provider:</span>{" "}
                <strong className="text-sky-300 capitalize">{backendStatus.market_provider || "Binance (Live)"}</strong>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">AI Model:</span>{" "}
                <strong className="text-sky-300 font-mono text-[10px]">
                  Qwen/Qwen3.8-2.4T-A95B
                </strong>
              </div>
            </div>
          </div>

          {/* Model Configuration Guidance */}
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              <span>Hugging Face AI Backend Setup</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              To configure your Hugging Face inference key securely, set <code className="text-sky-300 bg-slate-800 px-1 py-0.5 rounded">HF_TOKEN</code> in your backend <code className="text-sky-300 bg-slate-800 px-1 py-0.5 rounded">.env</code> file. The frontend communicates with the backend without exposing tokens.
            </p>
          </div>

          {/* Risk Disclaimer */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-slate-300 space-y-1.5">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Risk Disclaimer
            </div>
            <p className="leading-relaxed">
              Gul Trade AI provides technical analysis and quantitative market intelligence for educational purposes only. It never guarantees profit or guarantees trade outcomes.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#121824] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-500 hover:bg-sky-400 rounded-xl transition-colors shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
