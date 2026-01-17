"""
Mock market data generator for Tanjiro NPC (temporary until real data infrastructure exists).

This module will be replaced when indicators, price_snapshots, and fear_greed tables are implemented.
"""
import random
from typing import Dict, List, Any
from datetime import datetime


class MockMarketData:
    """Generates realistic mock market data for technical analysis."""

    # Default watchlist (will be replaced by watchlist table)
    DEFAULT_SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "SUIUSDT"]

    @staticmethod
    def get_btc_health() -> Dict[str, Any]:
        """
        Generate mock BTC health metrics.

        Future: Read from indicators table filtered by symbol='BTCUSDT'

        Returns:
            Dict with: trend_score (0-100), volume_score (0-100),
                      dominance (%), dominance_score (0-100)
        """
        # Mock realistic values with some randomization
        trend_score = random.randint(40, 85)  # EMA-based trend strength
        volume_score = random.randint(35, 80)  # Volume vs 30-day average
        dominance = random.uniform(52.0, 58.0)  # BTC market dominance %

        # Dominance scoring: 54-56% is neutral (score ~50)
        # Higher dominance = risk-off (lower score for alts)
        # Lower dominance = risk-on (higher score for alts)
        if dominance < 54:
            dominance_score = 60 + (54 - dominance) * 10  # Risk-on
        elif dominance > 56:
            dominance_score = 50 - (dominance - 56) * 8   # Risk-off
        else:
            dominance_score = 50  # Neutral

        return {
            "trend_score": trend_score,
            "volume_score": volume_score,
            "dominance": round(dominance, 1),
            "dominance_score": max(0, min(100, dominance_score)),
            "trend_direction": "bullish" if trend_score > 60 else "bearish" if trend_score < 40 else "neutral",
            "ema_50": 93271.50,  # Mock current price position
            "ema_200": 89432.20,
        }

    @staticmethod
    def get_altcoins_health(symbols: List[str] = None) -> Dict[str, Any]:
        """
        Generate mock altcoins health metrics across watchlist.

        Future: Read from indicators table for multiple symbols

        Returns:
            Dict with: breadth_score (0-100), correlation_score (0-100),
                      assets_in_buy_zone (list), buy_zone_pct (%)
        """
        if symbols is None:
            symbols = MockMarketData.DEFAULT_SYMBOLS[1:]  # Exclude BTC

        # Mock individual asset conditions
        assets_in_buy_zone = []
        rsi_values = {}

        for symbol in symbols:
            rsi = random.randint(25, 75)
            rsi_values[symbol] = rsi

            # Consider "buy zone" if RSI < 45 (oversold or recovering)
            if rsi < 45:
                assets_in_buy_zone.append({
                    "symbol": symbol.replace("USDT", ""),
                    "rsi": rsi,
                    "reason": "RSI oversold" if rsi < 30 else "RSI recovering"
                })

        buy_zone_pct = (len(assets_in_buy_zone) / len(symbols)) * 100

        # Breadth: % of assets above their EMA50 (mock)
        above_ema = random.randint(40, 85)

        # Correlation with BTC (0-100): high = alts follow BTC closely
        correlation = random.randint(60, 95)

        # Score: prefer moderate correlation (70-85) and high breadth
        breadth_score = above_ema
        correlation_score = 100 - abs(75 - correlation)  # Penalize extremes

        return {
            "breadth_score": breadth_score,
            "correlation_score": correlation_score,
            "assets_in_buy_zone": assets_in_buy_zone,
            "buy_zone_pct": round(buy_zone_pct, 1),
            "above_ema50_pct": above_ema,
            "btc_correlation": correlation,
            "rsi_values": rsi_values,
        }

    @staticmethod
    def get_sentiment_risk() -> Dict[str, Any]:
        """
        Generate mock sentiment and risk metrics.

        Future: Read from fear_greed table

        Returns:
            Dict with: fear_greed_index (0-100), risk_score (0-100),
                      volume_trend_score (0-100)
        """
        # Fear & Greed Index (alternative.me)
        fear_greed = random.randint(20, 80)

        # Scoring: extreme fear (0-25) = opportunity, extreme greed (75-100) = warning
        if fear_greed < 25:
            fg_score = 75  # Contrarian opportunity
        elif fear_greed > 75:
            fg_score = 30  # Overheated
        else:
            fg_score = 50 + (50 - fear_greed) * 0.4  # Neutral zone

        # Volume trend: current market volume vs 7-day average
        volume_trend_score = random.randint(40, 85)

        # Overall risk score
        risk_score = (fg_score + volume_trend_score) / 2

        return {
            "fear_greed_index": fear_greed,
            "fear_greed_classification": MockMarketData._classify_fear_greed(fear_greed),
            "fear_greed_score": round(fg_score, 1),
            "volume_trend_score": volume_trend_score,
            "risk_score": round(risk_score, 1),
        }

    @staticmethod
    def _classify_fear_greed(value: int) -> str:
        """Classify Fear & Greed index into categories."""
        if value <= 25:
            return "Extreme Fear"
        elif value <= 45:
            return "Fear"
        elif value <= 55:
            return "Neutral"
        elif value <= 75:
            return "Greed"
        else:
            return "Extreme Greed"

    @staticmethod
    def detect_special_events() -> Dict[str, List[str]]:
        """
        Detect special technical events for bonuses/penalties.

        Future: Calculate from real candlestick data in price_snapshots

        Returns:
            Dict with bonuses (list) and penalties (list)
        """
        bonuses = []
        penalties = []

        # Random event simulation (20% chance each)
        if random.random() < 0.2:
            bonuses.append("BTC golden cross detected")

        if random.random() < 0.15:
            bonuses.append("3+ assets with bullish divergence")

        if random.random() < 0.1:
            penalties.append("High volatility spike (distribution pattern)")

        if random.random() < 0.12:
            penalties.append("Extreme greed (Fear & Greed > 80)")

        return {
            "bonuses": bonuses,
            "penalties": penalties,
        }
