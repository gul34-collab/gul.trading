import math
from typing import List, Dict, Any, Tuple, Optional
from app.models.schemas import (
    Candle,
    TechnicalIndicators,
    IndicatorRSI,
    IndicatorMACD,
    IndicatorEMAs,
    IndicatorSMAs,
    IndicatorBollinger,
    SupportResistance,
    MarketAnalysisResult,
)


class TechnicalAnalysisEngine:
    @staticmethod
    def calculate_sma(closes: List[float], period: int) -> Optional[float]:
        if len(closes) < period or period <= 0:
            return None
        return sum(closes[-period:]) / period

    @staticmethod
    def calculate_ema_series(closes: List[float], period: int) -> List[float]:
        if len(closes) < period:
            return []
        k = 2 / (period + 1)
        ema_series = [sum(closes[:period]) / period]
        for price in closes[period:]:
            new_ema = price * k + ema_series[-1] * (1 - k)
            ema_series.append(new_ema)
        return ema_series

    @staticmethod
    def calculate_ema(closes: List[float], period: int) -> Optional[float]:
        series = TechnicalAnalysisEngine.calculate_ema_series(closes, period)
        return series[-1] if series else None

    @staticmethod
    def calculate_rsi(closes: List[float], period: int = 14) -> IndicatorRSI:
        if len(closes) <= period:
            return IndicatorRSI(value=50.0, status="Neutral", history=[])

        gains = []
        losses = []
        for i in range(1, len(closes)):
            diff = closes[i] - closes[i - 1]
            gains.append(max(diff, 0.0))
            losses.append(max(-diff, 0.0))

        if len(gains) < period:
            return IndicatorRSI(value=50.0, status="Neutral", history=[])

        # Wilder's Smoothing
        avg_gain = sum(gains[:period]) / period
        avg_loss = sum(losses[:period]) / period

        rsi_history = []
        first_rs = avg_gain / avg_loss if avg_loss != 0 else 100.0
        first_rsi = 100.0 - (100.0 / (1.0 + first_rs)) if avg_loss != 0 else 100.0
        rsi_history.append(round(first_rsi, 2))

        for i in range(period, len(gains)):
            avg_gain = (avg_gain * (period - 1) + gains[i]) / period
            avg_loss = (avg_loss * (period - 1) + losses[i]) / period
            if avg_loss == 0:
                rsi_val = 100.0
            else:
                rs = avg_gain / avg_loss
                rsi_val = 100.0 - (100.0 / (1.0 + rs))
            rsi_history.append(round(rsi_val, 2))

        latest_rsi = rsi_history[-1] if rsi_history else 50.0

        if latest_rsi >= 70:
            status = "Overbought"
        elif latest_rsi <= 30:
            status = "Oversold"
        elif latest_rsi > 55:
            status = "Bullish"
        elif latest_rsi < 45:
            status = "Bearish"
        else:
            status = "Neutral"

        return IndicatorRSI(value=round(latest_rsi, 2), status=status, history=rsi_history[-30:])

    @staticmethod
    def calculate_macd(closes: List[float]) -> IndicatorMACD:
        if len(closes) < 35:
            return IndicatorMACD(macd=0.0, signal=0.0, histogram=0.0, trend="Neutral")

        ema12_series = TechnicalAnalysisEngine.calculate_ema_series(closes, 12)
        ema26_series = TechnicalAnalysisEngine.calculate_ema_series(closes, 26)

        # Align lengths
        offset = len(ema12_series) - len(ema26_series)
        macd_line = [ema12 - ema26 for ema12, ema26 in zip(ema12_series[offset:], ema26_series)]

        if len(macd_line) < 9:
            return IndicatorMACD(macd=0.0, signal=0.0, histogram=0.0, trend="Neutral")

        signal_series = TechnicalAnalysisEngine.calculate_ema_series(macd_line, 9)
        if not signal_series:
            return IndicatorMACD(macd=0.0, signal=0.0, histogram=0.0, trend="Neutral")

        curr_macd = macd_line[-1]
        curr_signal = signal_series[-1]
        histogram = curr_macd - curr_signal

        # Trend detection
        prev_macd = macd_line[-2] if len(macd_line) > 1 else curr_macd
        prev_signal = signal_series[-2] if len(signal_series) > 1 else curr_signal
        prev_hist = prev_macd - prev_signal

        if prev_hist <= 0 and histogram > 0:
            trend = "Bullish Crossover"
        elif prev_hist >= 0 and histogram < 0:
            trend = "Bearish Crossover"
        elif histogram > 0 and histogram > prev_hist:
            trend = "Bullish Acceleration"
        elif histogram < 0 and histogram < prev_hist:
            trend = "Bearish Acceleration"
        elif histogram > 0:
            trend = "Bullish Momentum"
        else:
            trend = "Bearish Momentum"

        return IndicatorMACD(
            macd=round(curr_macd, 4),
            signal=round(curr_signal, 4),
            histogram=round(histogram, 4),
            trend=trend
        )

    @staticmethod
    def calculate_bollinger(closes: List[float], period: int = 20, num_std: float = 2.0) -> IndicatorBollinger:
        if len(closes) < period:
            last_p = closes[-1] if closes else 0.0
            return IndicatorBollinger(upper=last_p, middle=last_p, lower=last_p, bandwidth=0.0, percent_b=0.5)

        window = closes[-period:]
        mean = sum(window) / period
        variance = sum((x - mean) ** 2 for x in window) / period
        std_dev = math.sqrt(variance)

        upper = mean + (num_std * std_dev)
        lower = mean - (num_std * std_dev)
        bandwidth = ((upper - lower) / mean) * 100 if mean > 0 else 0
        last_price = closes[-1]
        percent_b = (last_price - lower) / (upper - lower) if (upper - lower) > 0 else 0.5

        return IndicatorBollinger(
            upper=round(upper, 2),
            middle=round(mean, 2),
            lower=round(lower, 2),
            bandwidth=round(bandwidth, 2),
            percent_b=round(percent_b, 4)
        )

    @staticmethod
    def calculate_atr(candles: List[Candle], period: int = 14) -> float:
        if len(candles) < period + 1:
            return 0.0

        tr_list = []
        for i in range(1, len(candles)):
            high = candles[i].high
            low = candles[i].low
            prev_close = candles[i - 1].close
            tr = max(high - low, abs(high - prev_close), abs(low - prev_close))
            tr_list.append(tr)

        if len(tr_list) < period:
            return 0.0

        atr = sum(tr_list[:period]) / period
        for tr in tr_list[period:]:
            atr = (atr * (period - 1) + tr) / period

        return round(atr, 2)

    @staticmethod
    def calculate_support_resistance(candles: List[Candle], current_price: float) -> SupportResistance:
        if not candles:
            return SupportResistance(
                support_levels=[round(current_price * 0.95, 2), round(current_price * 0.90, 2)],
                resistance_levels=[round(current_price * 1.05, 2), round(current_price * 1.10, 2)],
                primary_support=round(current_price * 0.97, 2),
                primary_resistance=round(current_price * 1.03, 2),
                pivot_point=round(current_price, 2)
            )

        # Standard Pivot Point calculation from recent candles
        recent_window = candles[-14:] if len(candles) >= 14 else candles
        high_max = max(c.high for c in recent_window)
        low_min = min(c.low for c in recent_window)
        close_last = candles[-1].close

        pp = (high_max + low_min + close_last) / 3.0
        r1 = (2 * pp) - low_min
        s1 = (2 * pp) - high_max
        r2 = pp + (high_max - low_min)
        s2 = pp - (high_max - low_min)
        r3 = high_max + 2 * (pp - low_min)
        s3 = low_min - 2 * (high_max - pp)

        # Pivot extrema clusters
        pivot_lows = []
        pivot_highs = []
        for i in range(2, len(candles) - 2):
            c = candles[i]
            if c.low < candles[i - 1].low and c.low < candles[i - 2].low and c.low < candles[i + 1].low and c.low < candles[i + 2].low:
                pivot_lows.append(c.low)
            if c.high > candles[i - 1].high and c.high > candles[i - 2].high and c.high > candles[i + 1].high and c.high > candles[i + 2].high:
                pivot_highs.append(c.high)

        supports = [s for s in pivot_lows if s < current_price]
        resistances = [r for r in pivot_highs if r > current_price]

        # Combine standard pivots and local price action pivots
        supports.extend([s1, s2, s3])
        resistances.extend([r1, r2, r3])

        # Filter & sort unique values
        supports = sorted(list({round(s, 2) for s in supports if s < current_price}), reverse=True)
        resistances = sorted(list({round(r, 2) for r in resistances if r > current_price}))

        if not supports:
            supports = [round(current_price * 0.97, 2), round(current_price * 0.93, 2), round(current_price * 0.88, 2)]
        if not resistances:
            resistances = [round(current_price * 1.03, 2), round(current_price * 1.07, 2), round(current_price * 1.12, 2)]

        primary_sup = supports[0] if supports else round(current_price * 0.97, 2)
        primary_res = resistances[0] if resistances else round(current_price * 1.03, 2)

        return SupportResistance(
            support_levels=supports[:4],
            resistance_levels=resistances[:4],
            primary_support=primary_sup,
            primary_resistance=primary_res,
            pivot_point=round(pp, 2)
        )

    @classmethod
    def analyze(cls, symbol: str, candles: List[Candle], ticker_24h_percent: float = 0.0) -> MarketAnalysisResult:
        if not candles:
            raise ValueError("No candlestick data available for analysis")

        closes = [c.close for c in candles]
        volumes = [c.volume for c in candles]
        current_price = closes[-1]

        # Indicators
        rsi = cls.calculate_rsi(closes, 14)
        macd = cls.calculate_macd(closes)
        ema20 = cls.calculate_ema(closes, 20)
        ema50 = cls.calculate_ema(closes, 50)
        ema200 = cls.calculate_ema(closes, 200) if len(closes) >= 200 else cls.calculate_ema(closes, len(closes))
        sma20 = cls.calculate_sma(closes, 20)
        sma50 = cls.calculate_sma(closes, 50)
        bollinger = cls.calculate_bollinger(closes, 20, 2.0)
        atr = cls.calculate_atr(candles, 14)

        # 14-period momentum (Rate of change)
        momentum_14 = 0.0
        if len(closes) >= 15:
            momentum_14 = round(((closes[-1] - closes[-15]) / closes[-15]) * 100, 2)

        # Volume Trend
        avg_vol_20 = sum(volumes[-20:]) / min(len(volumes), 20) if volumes else 1.0
        latest_vol = volumes[-1] if volumes else 1.0
        if latest_vol > avg_vol_20 * 1.5:
            vol_trend = "Surging"
        elif latest_vol > avg_vol_20 * 1.05:
            vol_trend = "Above Average"
        else:
            vol_trend = "Below Average"

        indicators = TechnicalIndicators(
            rsi=rsi,
            macd=macd,
            emas=IndicatorEMAs(
                ema20=round(ema20, 2) if ema20 else None,
                ema50=round(ema50, 2) if ema50 else None,
                ema200=round(ema200, 2) if ema200 else None,
            ),
            smas=IndicatorSMAs(
                sma20=round(sma20, 2) if sma20 else None,
                sma50=round(sma50, 2) if sma50 else None,
            ),
            bollinger=bollinger,
            momentum_14=momentum_14,
            atr_14=atr,
            volume_trend=vol_trend,
        )

        levels = cls.calculate_support_resistance(candles, current_price)

        # Composite Scoring & Signals
        bullish_points = 0
        bearish_points = 0
        signals = []

        # 1. RSI
        if rsi.value > 55 and rsi.value < 70:
            bullish_points += 2
            signals.append({"name": "RSI Bullish Zone", "type": "bullish", "desc": f"RSI at {rsi.value} shows healthy buying momentum."})
        elif rsi.value >= 70:
            signals.append({"name": "RSI Overbought", "type": "neutral", "desc": f"RSI at {rsi.value} indicates strong trend but near overbought territory."})
            bullish_points += 1
        elif rsi.value < 45 and rsi.value > 30:
            bearish_points += 2
            signals.append({"name": "RSI Bearish Zone", "type": "bearish", "desc": f"RSI at {rsi.value} shows downward pressure."})
        elif rsi.value <= 30:
            signals.append({"name": "RSI Oversold", "type": "bullish", "desc": f"RSI at {rsi.value} indicates potential oversold rebound opportunity."})
            bullish_points += 1

        # 2. MACD
        if "Bullish" in macd.trend or macd.histogram > 0:
            bullish_points += 3
            signals.append({"name": "MACD Histogram Positive", "type": "bullish", "desc": f"MACD line ({macd.macd}) above signal line ({macd.signal})."})
        else:
            bearish_points += 3
            signals.append({"name": "MACD Bearish", "type": "bearish", "desc": f"MACD histogram is negative ({macd.histogram})."})

        # 3. EMAs Alignment
        if ema20 and current_price > ema20:
            bullish_points += 2
            signals.append({"name": "Price > EMA 20", "type": "bullish", "desc": f"Asset trades above short-term EMA 20 ({round(ema20, 2)})."})
        elif ema20 and current_price < ema20:
            bearish_points += 2
            signals.append({"name": "Price < EMA 20", "type": "bearish", "desc": f"Asset is below short-term EMA 20 ({round(ema20, 2)})."})

        if ema50 and ema20 and ema20 > ema50:
            bullish_points += 2
            signals.append({"name": "Golden Trend Alignment", "type": "bullish", "desc": "EMA 20 is trading above EMA 50."})
        elif ema50 and ema20 and ema20 < ema50:
            bearish_points += 2
            signals.append({"name": "Death Cross Trend", "type": "bearish", "desc": "EMA 20 is trading below EMA 50."})

        # 4. Bollinger Bands position
        if bollinger.percent_b > 0.8:
            signals.append({"name": "Upper Bollinger Test", "type": "neutral", "desc": "Price is testing upper volatility band."})
        elif bollinger.percent_b < 0.2:
            signals.append({"name": "Lower Bollinger Support", "type": "neutral", "desc": "Price is testing lower volatility band."})

        # 5. Volatility assessment
        volatility_ratio = (atr / current_price) * 100 if current_price > 0 else 0
        if volatility_ratio > 4.0:
            volatility = "High"
        elif volatility_ratio > 1.8:
            volatility = "Moderate"
        else:
            volatility = "Low"

        # Sentiment score (0 to 100)
        total_weight = max(bullish_points + bearish_points, 1)
        raw_sentiment = int((bullish_points / total_weight) * 100)
        sentiment_score = max(5, min(95, raw_sentiment))

        if sentiment_score >= 70:
            trend = "Bullish"
            trend_strength = "Strong"
            sentiment_label = "Strongly Bullish"
            momentum = "Strong Bullish"
        elif sentiment_score >= 55:
            trend = "Bullish"
            trend_strength = "Moderate"
            sentiment_label = "Bullish"
            momentum = "Moderate Bullish"
        elif sentiment_score <= 30:
            trend = "Bearish"
            trend_strength = "Strong"
            sentiment_label = "Strongly Bearish"
            momentum = "Strong Bearish"
        elif sentiment_score <= 45:
            trend = "Bearish"
            trend_strength = "Moderate"
            sentiment_label = "Bearish"
            momentum = "Moderate Bearish"
        else:
            trend = "Neutral"
            trend_strength = "Weak"
            sentiment_label = "Neutral"
            momentum = "Neutral"

        summary = (
            f"{symbol} is showing a {trend_strength.lower()} {trend.lower()} structure with RSI at {rsi.value} "
            f"and MACD in {macd.trend.lower()} territory. Key immediate support stands at ${levels.primary_support:,.2f} "
            f"and primary overhead resistance at ${levels.primary_resistance:,.2f}."
        )

        return MarketAnalysisResult(
            symbol=symbol,
            current_price=round(current_price, 2 if current_price > 10 else 4),
            change_24h_percent=round(ticker_24h_percent, 2),
            trend=trend,
            trend_strength=trend_strength,
            sentiment_score=sentiment_score,
            sentiment_label=sentiment_label,
            momentum=momentum,
            volatility=volatility,
            indicators=indicators,
            levels=levels,
            summary=summary,
            signals=signals,
        )


ta_engine = TechnicalAnalysisEngine()
