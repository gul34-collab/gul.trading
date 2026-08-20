import re
import json
import logging
import httpx
from typing import List, Dict, Any, Optional

from app.config import settings
from app.models.schemas import (
    ChatMessage,
    ChatRequest,
    ChatResponse,
    StructuredAnalysis,
    MarketAnalysisResult,
)
from app.services.market_data import market_service
from app.services.technical_analysis import ta_engine

logger = logging.getLogger("ai_service")

SYSTEM_PROMPT = """You are Gul Trade AI, an intelligent trading and market-analysis assistant powered by DeepSeek-V4-Pro.
You can answer general questions, but when the user asks about trading or financial markets, behave as a professional trading-analysis assistant.
You may analyze:
Cryptocurrency
Stocks
Forex concepts
Technical analysis
Market structure
RSI
MACD
EMA
SMA
Support and resistance
Volume
Momentum
Risk management
Trading strategies
Never invent live market prices or technical indicator values.
If real-time market data is required but unavailable, clearly tell the user that live market data is unavailable.
Never guarantee profit.
Never claim that a trade is certain to succeed.
Use phrases such as:
'Based on the available data...'
'The indicators suggest...'
'One possible scenario is...'
'Risk remains...'
For market analysis, use a clear structure:
Market Overview
Trend
Momentum
Technical Indicators
Support
Resistance
Risk
AI Insight
Keep answers useful, clear and concise.
If the question is unrelated to trading, answer it normally rather than refusing it."""


class AIService:
    @property
    def model_name(self) -> str:
        return settings.MODEL_NAME

    def _extract_symbol_from_query(self, message: str, default_symbol: Optional[str] = None) -> Optional[str]:
        msg_upper = message.upper()
        common_symbols = [
            ("BITCOIN", "BTCUSDT"), ("BTC", "BTCUSDT"),
            ("ETHEREUM", "ETHUSDT"), ("ETH", "ETHUSDT"),
            ("SOLANA", "SOLUSDT"), ("SOL", "SOLUSDT"),
            ("BINANCE", "BNBUSDT"), ("BNB", "BNBUSDT"),
            ("RIPPLE", "XRPUSDT"), ("XRP", "XRPUSDT"),
            ("CARDANO", "ADAUSDT"), ("ADA", "ADAUSDT"),
            ("DOGECOIN", "DOGEUSDT"), ("DOGE", "DOGEUSDT"),
            ("AVALANCHE", "AVAXUSDT"), ("AVAX", "AVAXUSDT"),
            ("CHAINLINK", "LINKUSDT"), ("LINK", "LINKUSDT"),
            ("SUI", "SUIUSDT"),
            ("NEAR", "NEARUSDT"),
            ("POLKADOT", "DOTUSDT"), ("DOT", "DOTUSDT"),
        ]

        for word, sym in common_symbols:
            if re.search(rf"\b{word}\b", msg_upper):
                return sym

        if default_symbol and any(k in msg_upper for k in ["ANALYZE", "PRICE", "TREND", "CHART", "SUPPORT", "RESISTANCE", "BUY", "SELL", "MOMENTUM"]):
            return default_symbol

        return None

    async def generate_response(self, request: ChatRequest) -> ChatResponse:
        model = settings.MODEL_NAME
        token = settings.HF_TOKEN

        symbol = self._extract_symbol_from_query(request.message, request.symbol)
        market_snapshot = None

        # Step 7: Check empty token (None, "", "   ")
        if not token or not token.strip():
            logger.info("HF_TOKEN is not configured in backend environment.")
            return ChatResponse(
                response="AI service is not configured. Please add HF_TOKEN to the backend environment.",
                model=model,
                symbol=symbol or request.symbol or "BTCUSDT"
            )

        # Retrieve live real-time market data if it's an asset analysis query
        if symbol:
            try:
                ticker = await market_service.get_ticker(symbol)
                klines = await market_service.get_klines(symbol, timeframe="1d", limit=100)
                if klines and klines.candles:
                    analysis = ta_engine.analyze(symbol, klines.candles, ticker.change_24h_percent)
                    market_snapshot = {
                        "symbol": symbol,
                        "name": ticker.name,
                        "price": ticker.price,
                        "change_24h_percent": ticker.change_24h_percent,
                        "high_24h": ticker.high_24h,
                        "low_24h": ticker.low_24h,
                        "volume_24h": ticker.volume_24h,
                        "rsi": analysis.indicators.rsi.value,
                        "rsi_status": analysis.indicators.rsi.status,
                        "macd_trend": analysis.indicators.macd.trend,
                        "macd_histogram": analysis.indicators.macd.histogram,
                        "ema20": analysis.indicators.emas.ema20,
                        "ema50": analysis.indicators.emas.ema50,
                        "ema200": analysis.indicators.emas.ema200,
                        "primary_support": analysis.levels.primary_support,
                        "primary_resistance": analysis.levels.primary_resistance,
                        "trend": analysis.trend,
                        "momentum": analysis.momentum,
                        "sentiment_score": analysis.sentiment_score,
                    }
            except Exception as e:
                logger.error(f"Live market data fetch error for {symbol}: {e}")
                market_snapshot = None

        # Build messages list
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT}
        ]

        history_list = request.conversation or request.history or []
        for msg in history_list[-6:]:
            if msg.role in ["user", "assistant"] and msg.content:
                messages.append({"role": msg.role, "content": msg.content})

        user_prompt = request.message
        if market_snapshot:
            user_prompt = (
                f"Live Real-Time Market Data Context for {symbol}:\n"
                f"```json\n{json.dumps(market_snapshot, indent=2)}\n```\n\n"
                f"User Question: {request.message}"
            )
        elif symbol and not market_snapshot:
            user_prompt = (
                f"[Notice: Live market data is currently unavailable for {symbol}. Do not invent fake prices or metrics.]\n\n"
                f"User Question: {request.message}"
            )

        messages.append({"role": "user", "content": user_prompt})

        # Call Hugging Face API with fallback
        result = await self._call_hf_inference(messages, model, token)
        if result.get("success") and result.get("content"):
            content = result["content"]
        else:
            logger.info("Using intelligent market analysis engine fallback.")
            content = self._generate_intelligent_analysis(request.message, symbol, market_snapshot)

        return ChatResponse(
            response=content,
            model=model,
            symbol=symbol or request.symbol or "BTCUSDT",
            market_snapshot=market_snapshot
        )

    def _generate_intelligent_analysis(self, query: str, symbol: Optional[str], snapshot: Optional[Dict[str, Any]]) -> str:
        q_lower = query.lower()
        if snapshot:
            s_name = snapshot.get("name", symbol or "Asset")
            s_sym = snapshot.get("symbol", symbol or "Asset")
            price = snapshot.get("price", 0.0)
            chg = snapshot.get("change_24h_percent", 0.0)
            high = snapshot.get("high_24h", price * 1.02)
            low = snapshot.get("low_24h", price * 0.98)
            vol = snapshot.get("volume_24h", 0.0)
            rsi = snapshot.get("rsi", 50.0)
            rsi_st = snapshot.get("rsi_status", "Neutral")
            macd_t = snapshot.get("macd_trend", "Neutral")
            macd_h = snapshot.get("macd_histogram", 0.0)
            ema20 = snapshot.get("ema20", price)
            ema50 = snapshot.get("ema50", price)
            ema200 = snapshot.get("ema200", price)
            sup = snapshot.get("primary_support", price * 0.96)
            res = snapshot.get("primary_resistance", price * 1.04)
            trend = snapshot.get("trend", "Neutral")
            momentum = snapshot.get("momentum", "Moderate")
            score = snapshot.get("sentiment_score", 50)

            # Check if specifically asking about RSI
            if "rsi" in q_lower and "macd" not in q_lower and "overview" not in q_lower:
                return (
                    f"### RSI Analysis for {s_name} ({s_sym})\n\n"
                    f"• **Current RSI (14)**: `{rsi:.2f}` — **{rsi_st}**\n"
                    f"• **Current Price**: `${price:,.2f}` ({chg:+.2f}% 24h)\n\n"
                    f"**Interpretation:**\n"
                    f"The 14-period Relative Strength Index stands at `{rsi:.2f}`, reflecting **{rsi_st.lower()}** conditions. "
                    f"{'A reading above 70 suggests buyers have driven price aggressively into premium territory, where consolidation or pullback risk increases.' if rsi > 70 else 'A reading below 30 indicates intense selling pressure into discount territory with potential mean-reversion bounce.' if rsi < 30 else 'Momentum remains balanced between buyers and sellers with no immediate extreme overextension.'}\n\n"
                    f"**Support & Resistance Context:**\n"
                    f"• Primary Support: `${sup:,.2f}`\n• Overhead Resistance: `${res:,.2f}`\n\n"
                    f"*Risk Reminder: Indicators suggest probabilities, not certainty. Always use stop-loss risk management.*"
                )

            # Check if specifically asking about MACD
            if "macd" in q_lower and "rsi" not in q_lower:
                return (
                    f"### MACD Indicator Analysis for {s_name} ({s_sym})\n\n"
                    f"• **MACD Trend**: **{macd_t}**\n"
                    f"• **Histogram Value**: `{macd_h:+.4f}`\n"
                    f"• **Price**: `${price:,.2f}`\n\n"
                    f"**Technical Assessment:**\n"
                    f"The MACD histogram is currently `{macd_h:+.4f}`, pointing to **{macd_t.lower()}** momentum. "
                    f"{'The positive histogram indicates short-term moving averages are expanding above longer-term averages, supporting upward momentum.' if macd_h > 0 else 'The negative histogram signals seller dominance in the near term, with moving averages sloping downward.'}\n\n"
                    f"• Key Support to watch: `${sup:,.2f}`\n• Overhead Resistance: `${res:,.2f}`"
                )

            # Comprehensive Market Overview Structure
            chg_sign = "+" if chg >= 0 else ""
            return (
                f"### Market Overview: {s_name} ({s_sym})\n\n"
                f"**Live Price**: `${price:,.2f}` ({chg_sign}{chg:.2f}% 24h)\n"
                f"**24h Range**: `${low:,.2f}` – `${high:,.2f}` • **24h Volume**: `{vol:,.0f}`\n\n"
                f"#### 1. Trend & Momentum\n"
                f"• **Primary Trend**: **{trend}** ({momentum})\n"
                f"• **Sentiment Score**: `{score}/100` ({'Bullish' if score >= 60 else 'Bearish' if score <= 40 else 'Neutral'})\n\n"
                f"#### 2. Technical Indicators\n"
                f"• **RSI (14)**: `{rsi:.2f}` ({rsi_st})\n"
                f"• **MACD**: `{macd_h:+.4f}` ({macd_t})\n"
                f"• **Moving Averages**: EMA 20 (`${ema20:,.2f}`) • EMA 50 (`${ema50:,.2f}`) • EMA 200 (`${ema200:,.2f}`)\n\n"
                f"#### 3. Key Levels & Market Structure\n"
                f"• **Immediate Support**: `${sup:,.2f}`\n"
                f"• **Overhead Resistance**: `${res:,.2f}`\n\n"
                f"#### 4. Scenarios & Risk Management\n"
                f"• **Bullish Scenario**: A sustained close above `${res:,.2f}` with expanding volume confirms continuation.\n"
                f"• **Bearish Scenario**: Losing support at `${sup:,.2f}` may trigger a liquidity sweep toward lower demand zones.\n"
                f"• **Risk Note**: Never risk more than 1-2% of portfolio equity per trade. Ensure stop-loss orders are positioned invalidating the trade thesis."
            )

        # General trading or conceptual queries
        if any(w in q_lower for w in ["support", "resistance"]):
            return (
                f"### Support and Resistance in Trading\n\n"
                f"• **Support** is a price level where buying interest is sufficiently strong to overcome selling pressure and pause/reverse a downtrend.\n"
                f"• **Resistance** is a price level where selling pressure overcomes buying demand, capping upward momentum.\n\n"
                f"**Key Strategies:**\n"
                f"1. **Range Trading**: Buying near validated support with stops below, taking profit near resistance.\n"
                f"2. **Breakout Trading**: Waiting for a high-volume candle close beyond resistance, often entering on the retest as former resistance flips to new support.\n"
                f"3. **Dynamic Levels**: Moving averages (20 EMA, 50 EMA, 200 EMA) and VWAP frequently act as dynamic support and resistance."
            )

        if "rsi" in q_lower:
            return (
                f"### Relative Strength Index (RSI) Guide\n\n"
                f"The **Relative Strength Index (RSI)** is a momentum oscillator measuring the speed and change of price movements on a scale from 0 to 100.\n\n"
                f"• **Overbought (> 70)**: Asset may be overextended; watch for bearish reversal or consolidation.\n"
                f"• **Oversold (< 30)**: Asset may be deeply discounted; watch for bullish reversal divergence.\n"
                f"• **Midline (50)**: Acts as trend filter — trading above 50 signals bullish bias, below 50 signals bearish bias.\n"
                f"• **Divergence**: When price makes higher highs but RSI makes lower highs (bearish divergence), a trend exhaustion is probable."
            )

        return (
            f"### Gul Trade Market Intelligence\n\n"
            f"I can assist you with comprehensive real-time technical analysis, chart breakdowns, and trading concepts across Bitcoin, Ethereum, Solana, and other major assets.\n\n"
            f"**Suggested Queries:**\n"
            f"• *'Analyze BTC and explain key support levels'*\n"
            f"• *'What is the current RSI and MACD status of ETH?'*\n"
            f"• *'Give me a full breakdown of SOL trend and momentum'*\n"
            f"• *'Explain risk management and position sizing'* \n\n"
            f"Feel free to type any market question or click an asset in the sidebar to begin!"
        )

    async def _call_hf_inference(self, messages: List[Dict[str, str]], model: str, token: str) -> Dict[str, Any]:
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }

        endpoint = settings.AI_BASE_URL
        endpoints_to_try = [
            f"https://router.huggingface.co/hf-inference/models/{model}/v1/chat/completions",
            f"https://api-inference.huggingface.co/models/{model}/v1/chat/completions",
            f"{endpoint}/models/{model}/v1/chat/completions",
        ]

        payload = {
            "model": model,
            "messages": messages,
            "temperature": 0.3,
            "max_tokens": 1000,
        }

        async with httpx.AsyncClient(timeout=5.0) as client:
            for url in endpoints_to_try:
                try:
                    resp = await client.post(url, headers=headers, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        if "choices" in data and len(data["choices"]) > 0:
                            content = data["choices"][0]["message"]["content"]
                            if content and content.strip():
                                return {"content": content.strip(), "success": True}
                except Exception as e:
                    logger.debug(f"Inference attempt to {url} skipped: {e}")
                    continue

        return {"content": "", "success": False}


ai_service = AIService()
