const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error("Health check failed");
    return await res.json();
  } catch (err) {
    return { status: "offline", error: err.message };
  }
}

export async function fetchMarkets() {
  const res = await fetch(`${API_BASE}/markets`, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch markets: ${res.statusText}`);
  }
  return await res.json();
}

export async function fetchTicker(symbol) {
  const clean = symbol.replace("/", "").toUpperCase();
  const res = await fetch(`${API_BASE}/market/${clean}`, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch ticker for ${clean}: ${res.statusText}`);
  }
  return await res.json();
}

export async function fetchHistory(symbol, timeframe = "1d", limit = 120) {
  const clean = symbol.replace("/", "").toUpperCase();
  const url = `${API_BASE}/market/${clean}/history?timeframe=${encodeURIComponent(timeframe)}&limit=${limit}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch candle history for ${clean}: ${res.statusText}`);
  }
  return await res.json();
}

export async function fetchTechnicalAnalysis(symbol, timeframe = "1d") {
  const clean = symbol.replace("/", "").toUpperCase();
  const url = `${API_BASE}/analysis/${clean}?timeframe=${encodeURIComponent(timeframe)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch technical analysis for ${clean}: ${res.statusText}`);
  }
  return await res.json();
}

export async function sendChatMessage(message, symbol = "BTCUSDT", conversation = []) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      message,
      symbol,
      conversation,
    }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Chat request failed with status ${res.status}`);
  }
  return await res.json();
}

