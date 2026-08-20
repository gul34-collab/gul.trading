import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  fetchMarkets,
  fetchTicker,
  fetchHistory,
  fetchTechnicalAnalysis,
  checkHealth,
} from "../services/api";

const TradingContext = createContext(null);

export function TradingProvider({ children }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeSymbol, setActiveSymbol] = useState("BTCUSDT");
  const [timeframe, setTimeframe] = useState("1d");
  const [chartType, setChartType] = useState("candlestick");

  // Data states
  const [markets, setMarkets] = useState([]);
  const [ticker, setTicker] = useState(null);
  const [history, setHistory] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [backendStatus, setBackendStatus] = useState({ status: "checking" });

  // Loading & error states
  const [loadingMarkets, setLoadingMarkets] = useState(true);
  const [loadingTicker, setLoadingTicker] = useState(true);
  const [loadingChart, setLoadingChart] = useState(true);
  const [loadingAnalysis, setLoadingAnalysis] = useState(true);
  const [error, setError] = useState(null);

  // Watchlist in localStorage
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem("gultrade_watchlist");
      return saved ? JSON.parse(saved) : ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"];
    } catch {
      return ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"];
    }
  });

  const toggleWatchlist = useCallback((symbol) => {
    const clean = symbol.toUpperCase();
    setWatchlist((prev) => {
      const exists = prev.includes(clean);
      const updated = exists ? prev.filter((s) => s !== clean) : [...prev, clean];
      try {
        localStorage.setItem("gultrade_watchlist", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to save watchlist", e);
      }
      return updated;
    });
  }, []);

  const isWatchlisted = useCallback(
    (symbol) => watchlist.includes(symbol.toUpperCase()),
    [watchlist]
  );

  // Check backend health
  useEffect(() => {
    async function initHealth() {
      const res = await checkHealth();
      setBackendStatus(res);
    }
    initHealth();
    const interval = setInterval(initHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch all markets
  const loadMarkets = useCallback(async () => {
    try {
      setLoadingMarkets(true);
      const data = await fetchMarkets();
      if (Array.isArray(data) && data.length > 0) {
        setMarkets(data);
      }
    } catch (err) {
      console.warn("Could not load markets from backend:", err.message);
    } finally {
      setLoadingMarkets(false);
    }
  }, []);

  useEffect(() => {
    loadMarkets();
    const interval = setInterval(loadMarkets, 15000);
    return () => clearInterval(interval);
  }, [loadMarkets]);

  // Load single asset ticker, history & technical analysis
  const loadAssetData = useCallback(async (sym, tf) => {
    try {
      setLoadingTicker(true);
      setLoadingChart(true);
      setLoadingAnalysis(true);
      setError(null);

      const [tickerRes, historyRes, analysisRes] = await Promise.allSettled([
        fetchTicker(sym),
        fetchHistory(sym, tf, 120),
        fetchTechnicalAnalysis(sym, tf),
      ]);

      if (tickerRes.status === "fulfilled") {
        setTicker(tickerRes.value);
      }
      if (historyRes.status === "fulfilled" && historyRes.value?.candles) {
        setHistory(historyRes.value.candles);
      }
      if (analysisRes.status === "fulfilled") {
        setAnalysis(analysisRes.value);
      }
    } catch (err) {
      console.error(`Error loading asset data for ${sym}:`, err);
      setError(`Failed to fetch data for ${sym}`);
    } finally {
      setLoadingTicker(false);
      setLoadingChart(false);
      setLoadingAnalysis(false);
    }
  }, []);

  useEffect(() => {
    loadAssetData(activeSymbol, timeframe);
    const interval = setInterval(() => loadAssetData(activeSymbol, timeframe), 20000);
    return () => clearInterval(interval);
  }, [activeSymbol, timeframe, loadAssetData]);

  const selectSymbol = useCallback((sym) => {
    const clean = sym.toUpperCase().trim();
    const normalized = clean.endsWith("USDT") || clean.endsWith("USD") ? clean : `${clean}USDT`;
    setActiveSymbol(normalized);
  }, []);

  return (
    <TradingContext.Provider
      value={{
        activeTab,
        setActiveTab,
        activeSymbol,
        selectSymbol,
        timeframe,
        setTimeframe,
        chartType,
        setChartType,
        ticker,
        history,
        analysis,
        markets,
        allMarkets: markets,
        watchlist,
        toggleWatchlist,
        isWatchlisted,
        backendStatus,
        loadingMarkets,
        loadingTicker,
        loadingChart,
        loadingAnalysis,
        error,
        refreshData: () => loadAssetData(activeSymbol, timeframe),
      }}
    >
      {children}
    </TradingContext.Provider>
  );
}

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error("useTrading must be used within a TradingProvider");
  }
  return context;
};
