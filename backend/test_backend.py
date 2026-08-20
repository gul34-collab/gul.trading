import asyncio
import sys
import os

sys.stdout.reconfigure(encoding='utf-8')

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.services.market_data import market_service
from app.services.technical_analysis import ta_engine
from app.services.ai_service import ai_service
from app.models.schemas import ChatRequest


async def run_tests():
    print("=== Testing Market Data Service ===")
    tickers = await market_service.get_all_tickers()
    print(f"Loaded {len(tickers)} tickers:")
    for t in tickers[:3]:
        print(f"  - {t.name} ({t.symbol}): ${t.price:,.2f} ({t.change_24h_percent:+.2f}%)")

    print("\n=== Testing Single Ticker & History ===")
    btc_ticker = await market_service.get_ticker("BTCUSDT")
    print(f"BTC Ticker: ${btc_ticker.price:,.2f}, 24h Vol: {btc_ticker.volume_24h:,.0f}")

    history = await market_service.get_klines("BTCUSDT", "1d", 100)
    print(f"Historical Candles count: {len(history.candles)}")

    print("\n=== Testing Technical Analysis Engine ===")
    analysis = ta_engine.analyze("BTCUSDT", history.candles, btc_ticker.change_24h_percent)
    print(f"Trend: {analysis.trend} ({analysis.trend_strength})")
    print(f"Sentiment Score: {analysis.sentiment_score}/100 ({analysis.sentiment_label})")
    print(f"RSI (14): {analysis.indicators.rsi.value} ({analysis.indicators.rsi.status})")
    print(f"MACD Histogram: {analysis.indicators.macd.histogram} ({analysis.indicators.macd.trend})")
    print(f"Primary Support: ${analysis.levels.primary_support:,.2f}")
    print(f"Primary Resistance: ${analysis.levels.primary_resistance:,.2f}")
    print(f"AI Summary: {analysis.summary}")

    print("\n=== Testing AI Service Chat Query ===")
    req = ChatRequest(message="Analyze BTC and explain RSI support levels", symbol="BTCUSDT")
    chat_res = await ai_service.generate_response(req)
    print("AI Chat Response Preview:")
    print(chat_res.response[:350] + "...")

    print("\n ALL BACKEND UNIT TESTS PASSED SUCCESSFULLY! ")


if __name__ == "__main__":
    asyncio.run(run_tests())
