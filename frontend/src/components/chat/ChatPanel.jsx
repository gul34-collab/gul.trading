import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Trash2,
  Bot,
  Paperclip,
  XCircle,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Activity,
  Layers,
  StopCircle,
} from "lucide-react";
import { ChatMessageItem } from "./ChatMessageItem";
import { SuggestedPrompts } from "./SuggestedPrompts";
import { sendChatMessage } from "../../services/api";
import { useTrading } from "../../context/TradingContext";
import { formatPrice, formatPercent } from "../../utils/formatters";

export function ChatPanel({ embedded = false, initialPrompt = null }) {
  const { activeSymbol, selectSymbol, backendStatus } = useTrading();
  const activeModel = backendStatus?.ai_model || "deepseek-ai/DeepSeek-V4-Pro-0813";

  const [messages, setMessages] = useState(() => {
    return [
      {
        role: "assistant",
        content: `👋 Hello! I am **Gul Trade AI** powered by **DeepSeek-V4-Pro**.\n\nI specialize in financial markets, technical analysis, and market intelligence for **${activeSymbol}** and other assets. You can ask me to analyze charts, explain indicators (RSI, MACD, EMAs), or answer general questions.\n\n*Note: All analysis is probabilistic and educational. Never risk capital you cannot afford to lose.*`,
        timestamp: Date.now(),
      },
    ];
  });

  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Handle initialPrompt trigger
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt]);

  // Auto-resize textarea
  const handleTextareaChange = (e) => {
    setInputValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  };

  const handleSendMessage = async (textToSend = null) => {
    const query = (textToSend || inputValue).trim();
    if (!query || loading) return;

    setError(null);
    setInputValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    const userMsg = {
      role: "user",
      content: query,
      timestamp: Date.now(),
    };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setLoading(true);

    // Format conversation history
    const conversationPayload = updatedMessages.slice(-8).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await sendChatMessage(query, activeSymbol, conversationPayload);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.response || "No response received.",
          symbol: res.symbol || activeSymbol,
          market_snapshot: res.market_snapshot || null,
          model: res.model || activeModel,
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      setError(err.message || "Failed to reach AI service.");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Unable to reach the AI service right now. Please try again.`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        role: "assistant",
        content: `Conversation reset. Ready to analyze **${activeSymbol}** or discuss market intelligence!`,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setLoading(false);
  };

  const handleRegenerate = () => {
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMessage) {
      handleSendMessage(lastUserMessage.content);
    }
  };

  const handleAttachIndicator = () => {
    setInputValue((prev) => `${prev ? prev + " " : ""}Analyze current RSI and MACD momentum`);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleClearInput = () => {
    setInputValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const isChatEmpty = messages.length <= 1;

  return (
    <div
      className={`flex flex-col rounded-2xl bg-[#0F141E] border border-slate-800/80 shadow-2xl overflow-hidden ${
        embedded ? "h-[620px]" : "h-[calc(100vh-120px)]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800/80 bg-[#121824]/90 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center font-bold text-xs">
            GT
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">Gul Trade</h2>
              <span className="text-xs text-slate-400 font-medium">| AI-Powered Trading Intelligence</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                AI Agent Online
              </span>
              <span>•</span>
              <span className="font-mono text-[10px] text-sky-300/80">{activeModel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/20 rounded-lg transition-all"
            title="Clear Chat History"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear chat</span>
          </button>
        </div>
      </div>

      {/* Messages List Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg, index) => (
          <ChatMessageItem
            key={index}
            message={msg}
            onRegenerate={handleRegenerate}
            isLastAssistant={index === messages.length - 1 && msg.role === "assistant"}
          />
        ))}

        {/* Suggested Prompts shown if conversation is minimal */}
        {isChatEmpty && !loading && (
          <div className="mt-6 pt-4 border-t border-slate-800/60">
            <div className="text-xs font-semibold text-slate-400 mb-3 px-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Suggested Trading Inquiries:
            </div>
            <SuggestedPrompts onSelectPrompt={handleSendMessage} activeSymbol={activeSymbol} />
          </div>
        )}

        {/* AI Typing / Calculation Indicator */}
        {loading && (
          <div className="flex gap-3 p-4 rounded-2xl bg-[#141A28] border border-slate-800/80 mr-4 backdrop-blur-sm">
            <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0 animate-pulse">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="space-y-2 flex-1">
              <div className="text-xs font-bold text-sky-300 flex items-center justify-between">
                <span>Gul Trade Agent analyzing market structure & indicators...</span>
                <button
                  onClick={handleStopGeneration}
                  className="flex items-center gap-1 text-[10px] text-rose-400 hover:text-rose-300 font-medium px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20"
                >
                  <StopCircle className="w-3 h-3" /> Stop
                </button>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-bounce"></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer / Large Modern Input Box */}
      <div className="p-4 border-t border-slate-800/80 bg-[#0C1018]/95 space-y-2.5">
        <div className="relative flex items-end gap-2 p-2 rounded-xl bg-[#131926] border border-slate-700/80 focus-within:border-sky-500/80 transition-all shadow-inner">
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputValue}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask Gul Trade about markets, trading or technical analysis..."
            className="w-full bg-transparent px-3 py-2 text-xs md:text-sm text-slate-100 placeholder-slate-500 resize-none focus:outline-none max-h-36"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            {inputValue.trim() && (
              <button
                onClick={handleClearInput}
                className="p-1.5 text-slate-500 hover:text-slate-300 transition-colors"
                title="Clear input"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={handleAttachIndicator}
              className="p-2 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-800 transition-all"
              title="Attach Technical Query"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || loading}
              className="px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md"
              title="Send Message"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
          <span>Enter → Send • Shift + Enter → New line</span>
          <span className="font-medium text-slate-400">Gul Trade • Probabilistic Market Intelligence</span>
        </div>
      </div>
    </div>
  );
}
