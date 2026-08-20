// Currency, number, and percentage formatters

export function formatPrice(price, decimals = null) {
  if (price === undefined || price === null || isNaN(price)) return "$0.00";
  const num = Number(price);
  if (decimals !== null) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  }
  if (num >= 1000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  }
  if (num >= 1) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 3,
      maximumFractionDigits: 4,
    }).format(num);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 6,
  }).format(num);
}

export function formatNumber(num, compact = true) {
  if (num === undefined || num === null || isNaN(num)) return "0";
  const n = Number(num);
  if (compact && n >= 1_000_000_000) {
    return `$${(n / 1_000_000_000).toFixed(2)}B`;
  }
  if (compact && n >= 1_000_000) {
    return `$${(n / 1_000_000).toFixed(2)}M`;
  }
  if (compact && n >= 1_000) {
    return `$${(n / 1_000).toFixed(2)}K`;
  }
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
}

export function formatPercent(percent) {
  if (percent === undefined || percent === null || isNaN(percent)) return "0.00%";
  const num = Number(percent);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(2)}%`;
}

export function formatTimestamp(ts, timeframe = "1d") {
  if (!ts) return "";
  const date = new Date(ts);
  if (timeframe === "1h" || timeframe === "4h") {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}
