from fastapi import APIRouter, HTTPException, Query
from app.models.schemas import MarketAnalysisResult
from app.services.market_data import market_service
from app.services.technical_analysis import ta_engine

router = APIRouter(prefix="/analysis", tags=["Technical Analysis"])


@router.get("/{symbol}", response_model=MarketAnalysisResult)
async def get_technical_analysis(
    symbol: str,
    timeframe: str = Query("1d", description="Timeframe for analysis: 1h, 4h, 1d, 1w")
):
    """
    Computes complete technical indicator matrix:
    - RSI (14)
    - MACD (12, 26, 9)
    - EMAs (20, 50, 200) & SMAs
    - Bollinger Bands & ATR
    - Support & Resistance price floors/ceilings
    - Trend & Composite Sentiment Score
    """
    try:
        ticker = await market_service.get_ticker(symbol)
        history = await market_service.get_klines(symbol, timeframe=timeframe, limit=150)
        if not history.candles:
            raise HTTPException(status_code=404, detail="Candlestick data unavailable")

        result = ta_engine.analyze(symbol, history.candles, ticker.change_24h_percent)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to calculate technical analysis: {str(e)}")
