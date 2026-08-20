import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Sparkles,
  User,
  Copy,
  Check,
  RotateCw,
  TrendingUp,
  TrendingDown,
  Activity,
  Shield,
} from "lucide-react";
import { formatPrice, formatPercent } from "../../utils/formatters";

export function ChatMessageItem({ message, onRegenerate, isLastAssistant }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const snapshot = message.market_snapshot;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <div
      className={`group flex gap-3 p-4 rounded-2xl transition-all duration-150 ${
        isUser
          ? "bg-[#161D2C]/90 border border-slate-700/60 ml-6 md:ml-12"
          : "bg-[#111723]/95 border border-slate-800/80 mr-2 md:mr-6 shadow-sm"
      }`}
    >
      {/* Avatar Icon */}
      <div
        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border ${
          isUser
            ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
            : "bg-sky-500/10 border-sky-500/30 text-sky-400"
        }`}
      >
        {isUser ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
      </div>

      {/* Message Body */}
      <div className="flex-1 overflow-hidden space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white">
              {isUser ? "You" : "Gul Trade AI"}
            </span>
            {!isUser && (
              <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded">
                Qwen Engine
              </span>
            )}
            {formattedTime && (
              <span className="text-[10px] text-slate-500">{formattedTime}</span>
            )}
          </div>

          {/* Action buttons (Copy / Regenerate) */}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <button
              onClick={handleCopy}
              className="p-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors"
              title="Copy message"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            {!isUser && isLastAssistant && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="p-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors"
                title="Regenerate response"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Compact Market Card if Market Data Snapshot is Attached */}
        {snapshot && snapshot.price && (
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/90 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">
                  {snapshot.symbol.replace("USDT", "")} / USDT
                </span>
                <span className="font-mono text-slate-300 font-semibold">
                  {formatPrice(snapshot.price)}
                </span>
              </div>
              <span
                className={`font-semibold flex items-center gap-0.5 text-xs ${
                  snapshot.change_24h_percent >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {snapshot.change_24h_percent >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {formatPercent(snapshot.change_24h_percent)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-800/80 text-[11px]">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Trend</span>
                <span className="font-semibold text-slate-200">{snapshot.trend || "Neutral"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">RSI (14)</span>
                <span className="font-mono font-semibold text-sky-400">{snapshot.rsi || "--"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Support</span>
                <span className="font-mono text-emerald-400">
                  {snapshot.primary_support ? formatPrice(snapshot.primary_support) : "--"}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Resistance</span>
                <span className="font-mono text-rose-400">
                  {snapshot.primary_resistance ? formatPrice(snapshot.primary_resistance) : "--"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Markdown Content */}
        <div className="text-xs md:text-sm text-slate-200 leading-relaxed font-normal prose prose-invert max-w-none prose-p:my-1 prose-headings:my-2 prose-headings:text-sky-300 prose-headings:font-bold prose-headings:text-xs prose-ul:my-1 prose-li:my-0.5 prose-strong:text-white prose-code:text-sky-300 prose-code:bg-slate-800/80 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
