from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class Candle(BaseModel):
    timestamp: int  # milliseconds timestamp
    open: float
    high: float
    low: float
    close: float
    volume: float
    date_str: Optional[str] = None


class OHLCVResponse(BaseModel):
    symbol: str
    timeframe: str
    candles: List[Candle]
    count: int


class MarketTicker(BaseModel):
    symbol: str
    base_asset: str
    quote_asset: str = "USDT"
    name: str
    price: float
    change_24h: float
    change_24h_percent: float
    high_24h: float
    low_24h: float
    volume_24h: float
    quote_volume_24h: float
    market_cap: Optional[float] = None
    sparkline: Optional[List[float]] = None
    last_updated: int


class IndicatorEMAs(BaseModel):
    ema20: Optional[float] = None
    ema50: Optional[float] = None
    ema200: Optional[float] = None


class IndicatorSMAs(BaseModel):
    sma20: Optional[float] = None
    sma50: Optional[float] = None


class IndicatorRSI(BaseModel):
    value: float
    status: str  # "Overbought", "Oversold", "Neutral", "Bullish", "Bearish"
    history: Optional[List[float]] = None


class IndicatorMACD(BaseModel):
    macd: float
    signal: float
    histogram: float
    trend: str  # "Bullish Crossover", "Bearish Crossover", "Bullish Divergence", "Bearish Divergence", "Neutral"


class IndicatorBollinger(BaseModel):
    upper: float
    middle: float
    lower: float
    bandwidth: float
    percent_b: float


class TechnicalIndicators(BaseModel):
    rsi: IndicatorRSI
    macd: IndicatorMACD
    emas: IndicatorEMAs
    smas: IndicatorSMAs
    bollinger: IndicatorBollinger
    momentum_14: float
    atr_14: float
    volume_trend: str  # "Above Average", "Below Average", "Surging"


class SupportResistance(BaseModel):
    support_levels: List[float]
    resistance_levels: List[float]
    primary_support: float
    primary_resistance: float
    pivot_point: float


class MarketAnalysisResult(BaseModel):
    symbol: str
    current_price: float
    change_24h_percent: float
    trend: str  # "Bullish", "Bearish", "Neutral"
    trend_strength: str  # "Strong", "Moderate", "Weak"
    sentiment_score: int  # 0 to 100 (0=Extreme Fear/Bearish, 100=Extreme Greed/Bullish)
    sentiment_label: str  # "Strongly Bullish", "Bullish", "Neutral", "Bearish", "Strongly Bearish"
    momentum: str  # "Strong Bullish", "Moderate Bullish", "Neutral", "Moderate Bearish", "Strong Bearish"
    volatility: str  # "High", "Moderate", "Low"
    indicators: TechnicalIndicators
    levels: SupportResistance
    summary: str
    signals: List[Dict[str, Any]]
    disclaimer: str = (
        "This analysis is for educational and informational purposes only and does "
        "not constitute financial advice. Past performance and indicators do not guarantee future returns."
    )


class StructuredAnalysis(BaseModel):
    market_overview: str
    trend: str
    momentum: str
    support: str
    resistance: str
    indicators: str
    ai_insight: str
    risk: str


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant" or "system"
    content: str
    timestamp: Optional[int] = None


class ChatRequest(BaseModel):
    message: str
    symbol: Optional[str] = "BTCUSDT"
    conversation: Optional[List[ChatMessage]] = []
    history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    response: str
    model: str = "Qwen/Qwen3.8-2.4T-A95B"
    structured: Optional[StructuredAnalysis] = None
    symbol: Optional[str] = None
    market_snapshot: Optional[Dict[str, Any]] = None
    disclaimer: str = (
        "Educational and informational purpose only. Not financial advice. "
        "Trading cryptocurrencies involves substantial risk of loss."
    )
