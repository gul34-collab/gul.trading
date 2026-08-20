import React, { useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { TradingProvider, useTrading } from "./context/TradingContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { BottomNav } from "./components/layout/BottomNav";
import { MarketSidebar } from "./components/layout/MarketSidebar";
import { StatCards } from "./components/dashboard/StatCards";
import { PriceChart } from "./components/dashboard/PriceChart";
import { TechnicalIndicatorsPanel } from "./components/dashboard/TechnicalIndicatorsPanel";
import { AIAnalysisPanel } from "./components/dashboard/AIAnalysisPanel";
import { ChatPanel } from "./components/chat/ChatPanel";
import { MarketsPage } from "./components/markets/MarketsPage";
import { WatchlistPage } from "./components/watchlist/WatchlistPage";
import { AnalysisPage } from "./components/analysis/AnalysisPage";
import { CryptoSelectorModal } from "./components/dashboard/CryptoSelectorModal";
import { SettingsModal } from "./components/settings/SettingsModal";
import { Sparkles, Bot, LineChart, Shield, ArrowUpRight } from "lucide-react";

function DashboardView({ onOpenChatWithPrompt, chatPrompt }) {
  const {
    activeSymbol,
    ticker,
    history,
    analysis,
    timeframe,
    setTimeframe,
    loadingTicker,
    loadingChart,
    loadingAnalysis,
  } = useTrading();

  return (
    <div className="space-y-5">
      {/* Hero Introduction Banner */}
      <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-r from-[#0F1523] via-[#121A2B] to-[#0E131F] border border-slate-800/90 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-black text-lg md:text-xl tracking-tight text-white">
              Gul Trade
            </span>
            <span className="px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/30 text-sky-400 font-bold text-[10px]">
              Qwen Intelligence
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-300">
            AI-Powered Trading Intelligence • Real-time market analytics, indicator calculation, and probabilistic market analysis.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-medium text-slate-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Focus: <span className="font-bold text-white">{activeSymbol}</span>
          </div>
        </div>
      </div>

      {/* Top 5 Market Stat Cards */}
      <StatCards ticker={ticker} loading={loadingTicker} />

      {/* Core Experience: AI Trading Agent Chatbox (8 cols) + Right Watchlist Market Panel (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Full-Featured AI Trading Agent Chatbox */}
        <div className="lg:col-span-8 h-full">
          <ChatPanel embedded={false} initialPrompt={chatPrompt} />
        </div>

        {/* Right Watchlist Sidebar Panel */}
        <div className="lg:col-span-4 space-y-5">
          <MarketSidebar onAnalyzeAsset={onOpenChatWithPrompt} />
          
          <AIAnalysisPanel
            analysis={analysis}
            loading={loadingAnalysis}
            onOpenChat={onOpenChatWithPrompt}
            symbol={activeSymbol}
          />
        </div>
      </div>

      {/* Live Chart & Technical Oscillators Studio */}
      <div className="space-y-4 pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <LineChart className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Interactive Price Chart & Technical Oscillators
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            {activeSymbol} • Timeframe: {timeframe.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5">
          <PriceChart
            symbol={activeSymbol}
            history={history}
            loading={loadingChart}
            timeframe={timeframe}
            setTimeframe={setTimeframe}
            analysis={analysis}
          />

          <TechnicalIndicatorsPanel analysis={analysis} loading={loadingAnalysis} />
        </div>
      </div>
    </div>
  );
}

function MainLayout() {
  const { activeTab, setActiveTab } = useTrading();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState(null);

  const handleOpenChatWithPrompt = (prompt) => {
    setChatInitialPrompt(prompt);
    setActiveTab("dashboard");
  };

  return (
    <div className="min-h-screen flex bg-[#0B0E14] text-slate-100 selection:bg-sky-500/30 selection:text-white">
      {/* Left Navigation Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        {/* Top Header */}
        <Header
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {/* Dynamic Main Content Area */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {activeTab === "dashboard" && (
            <DashboardView
              onOpenChatWithPrompt={handleOpenChatWithPrompt}
              chatPrompt={chatInitialPrompt}
            />
          )}

          {activeTab === "chat" && (
            <div className="h-full max-w-5xl mx-auto">
              <ChatPanel initialPrompt={chatInitialPrompt} />
            </div>
          )}

          {activeTab === "markets" && (
            <MarketsPage onAnalyzeAsset={(sym) => handleOpenChatWithPrompt(`Analyze ${sym}`)} />
          )}

          {activeTab === "analysis" && (
            <AnalysisPage onAnalyzeInChat={handleOpenChatWithPrompt} />
          )}

          {activeTab === "watchlist" && (
            <WatchlistPage onAnalyzeAsset={(sym) => handleOpenChatWithPrompt(`Analyze ${sym}`)} />
          )}
        </main>
      </div>

      {/* Modals */}
      <CryptoSelectorModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TradingProvider>
        <MainLayout />
      </TradingProvider>
    </ThemeProvider>
  );
}
