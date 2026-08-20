from fastapi import APIRouter, HTTPException, Query
from typing import List
from app.models.schemas import MarketTicker, OHLCVResponse
from app.services.market_data import market_service

router = APIRouter(prefix="/market", tags=["Market Data"])


@router.get("s", response_model=List[MarketTicker])
async def get_all_markets():
    """Retrieve top cryptocurrency market tickers with 24h stats."""
    try:
        return await market_service.get_all_tickers()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch market data: {str(e)}")


@router.get("/{symbol}", response_model=MarketTicker)
async def get_market_detail(symbol: str):
    """Retrieve detailed 24h statistics and live price for a single crypto symbol."""
    try:
        return await market_service.get_ticker(symbol)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch ticker for {symbol}: {str(e)}")


@router.get("/{symbol}/history", response_model=OHLCVResponse)
async def get_market_history(
    symbol: str,
    timeframe: str = Query("1d", description="Timeframe: 1h, 4h, 1d, 1w, 1m"),
    limit: int = Query(120, ge=10, le=500, description="Number of candles")
):
    """Retrieve historical OHLCV candlestick data for charting and indicator computations."""
    try:
        return await market_service.get_klines(symbol, timeframe=timeframe, limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch historical candles: {str(e)}")
