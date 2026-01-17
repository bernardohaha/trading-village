"""
Tanjiro NPC - Market Health Dashboard Service

Calculates Market Entry Score (0-100) based on 3 pillars:
- BTC Health (trend, volume, dominance)
- Altcoins Health (breadth, correlation, buy zones)
- Sentiment/Risk (Fear & Greed, volume trends)

Applies gates (multipliers) and bonuses/penalties for final score.
"""
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from datetime import datetime

from app.services.mock_market_data import MockMarketData


class TanjiroService:
    """Technical Analysis NPC - Market Entry Score Calculator."""

    # Pillar weights for final score (should sum to 1.0)
    WEIGHT_BTC = 0.35        # BTC health is most important
    WEIGHT_ALTS = 0.35       # Altcoins health equally important
    WEIGHT_SENTIMENT = 0.30  # Sentiment provides context

    # Score thresholds for text states
    STATE_THRESHOLDS = [
        (0, 20, "Evitar mercado"),
        (21, 40, "Aguardar melhores condições"),
        (41, 60, "Neutro - entradas seletivas"),
        (61, 80, "Favorável - procurar setups"),
        (81, 100, "Excelente - oportunidades fortes"),
    ]

    def __init__(self, db: Session):
        """
        Initialize Tanjiro service.

        Args:
            db: SQLAlchemy database session

        Note: Database currently unused (mock data), but kept for future integration
              with indicators, price_snapshots, fear_greed tables.
        """
        self.db = db
        self.mock_data = MockMarketData()

    def generate_summary(self) -> Dict[str, Any]:
        """
        Generate Tanjiro NPC summary with Market Entry Score.

        Returns:
            Dict with keys:
                - summary (str): One-line summary for NPC card
                - data (dict): Detailed breakdown for modal
        """
        # Calculate 3 pillar scores
        btc_health = self._calculate_btc_health()
        alts_health = self._calculate_alts_health()
        sentiment_risk = self._calculate_sentiment_risk()

        # Base score (weighted average)
        base_score = (
            btc_health["score"] * self.WEIGHT_BTC +
            alts_health["score"] * self.WEIGHT_ALTS +
            sentiment_risk["score"] * self.WEIGHT_SENTIMENT
        )

        # Apply gates (multipliers)
        gate_multiplier, gates_applied = self._apply_gates(
            btc_health, alts_health, sentiment_risk
        )
        gated_score = base_score * gate_multiplier

        # Apply bonuses/penalties
        bonus_value, events = self._apply_bonuses_penalties()
        final_score = max(0, min(100, gated_score + bonus_value))

        # Get text state
        state_text = self._get_state_text(final_score)

        # Format summary string
        summary = self._format_summary(final_score, state_text, btc_health, alts_health)

        # Build detailed data for modal
        data = {
            "market_score": round(final_score, 1),
            "state": state_text,
            "pillars": {
                "btc_health": btc_health,
                "alts_health": alts_health,
                "sentiment_risk": sentiment_risk,
            },
            "calculation": {
                "base_score": round(base_score, 1),
                "gate_multiplier": round(gate_multiplier, 2),
                "gated_score": round(gated_score, 1),
                "bonus_value": bonus_value,
                "final_score": round(final_score, 1),
            },
            "gates_applied": gates_applied,
            "events": events,
            "updated_at": datetime.utcnow().isoformat(),
        }

        return {
            "summary": summary,
            "data": data,
        }

    def _calculate_btc_health(self) -> Dict[str, Any]:
        """
        Calculate BTC Health pillar score (0-100).

        Combines:
        - Trend strength (EMA50 vs EMA200, higher highs/lows)
        - Volume (current vs 30-day average)
        - Dominance (market share %, context-dependent)

        Returns:
            Dict with score and metrics
        """
        btc_data = self.mock_data.get_btc_health()

        # Simple average of 3 components
        score = (
            btc_data["trend_score"] +
            btc_data["volume_score"] +
            btc_data["dominance_score"]
        ) / 3

        return {
            "score": round(score, 1),
            "trend_score": btc_data["trend_score"],
            "trend_direction": btc_data["trend_direction"],
            "volume_score": btc_data["volume_score"],
            "dominance": btc_data["dominance"],
            "dominance_score": btc_data["dominance_score"],
            "ema_50": btc_data["ema_50"],
            "ema_200": btc_data["ema_200"],
        }

    def _calculate_alts_health(self) -> Dict[str, Any]:
        """
        Calculate Altcoins Health pillar score (0-100).

        Combines:
        - Breadth (% of assets above EMA50)
        - Correlation with BTC (moderate is best)
        - Buy zone percentage (% of assets oversold/recovering)

        Returns:
            Dict with score and metrics
        """
        alts_data = self.mock_data.get_altcoins_health()

        # Weighted: breadth 40%, correlation 30%, buy zones 30%
        score = (
            alts_data["breadth_score"] * 0.4 +
            alts_data["correlation_score"] * 0.3 +
            alts_data["buy_zone_pct"] * 0.3
        )

        return {
            "score": round(score, 1),
            "breadth_score": alts_data["breadth_score"],
            "above_ema50_pct": alts_data["above_ema50_pct"],
            "correlation_score": alts_data["correlation_score"],
            "btc_correlation": alts_data["btc_correlation"],
            "buy_zone_pct": alts_data["buy_zone_pct"],
            "assets_in_buy_zone": alts_data["assets_in_buy_zone"],
            "rsi_values": alts_data["rsi_values"],
        }

    def _calculate_sentiment_risk(self) -> Dict[str, Any]:
        """
        Calculate Sentiment/Risk pillar score (0-100).

        Combines:
        - Fear & Greed Index (contrarian scoring)
        - Volume trend (current vs 7-day average)

        Returns:
            Dict with score and metrics
        """
        sentiment_data = self.mock_data.get_sentiment_risk()

        # Already averaged in mock_data.get_sentiment_risk()
        score = sentiment_data["risk_score"]

        return {
            "score": round(score, 1),
            "fear_greed_index": sentiment_data["fear_greed_index"],
            "fear_greed_classification": sentiment_data["fear_greed_classification"],
            "fear_greed_score": sentiment_data["fear_greed_score"],
            "volume_trend_score": sentiment_data["volume_trend_score"],
        }

    def _apply_gates(
        self,
        btc_health: Dict[str, Any],
        alts_health: Dict[str, Any],
        sentiment_risk: Dict[str, Any],
    ) -> tuple[float, List[str]]:
        """
        Apply gate multipliers to prevent false positives.

        Gates reduce final score when macro conditions are bad:
        - BTC bearish strong: score *= 0.75
        - Extreme volatility (distribution): score *= 0.85

        Returns:
            Tuple of (multiplier, list of applied gate descriptions)
        """
        multiplier = 1.0
        gates_applied = []

        # Gate 1: BTC bearish trend
        if btc_health["trend_direction"] == "bearish" and btc_health["trend_score"] < 35:
            multiplier *= 0.75
            gates_applied.append("BTC bearish forte (score reduzido 25%)")

        # Gate 2: Extreme volatility (check if distribution pattern in events)
        # Note: This will be integrated with real volatility data later
        sentiment_data = self.mock_data.get_sentiment_risk()
        if sentiment_data["fear_greed_index"] > 80:
            multiplier *= 0.85
            gates_applied.append("Volatilidade extrema / euforia (score reduzido 15%)")

        return multiplier, gates_applied

    def _apply_bonuses_penalties(self) -> tuple[int, Dict[str, List[str]]]:
        """
        Apply discrete bonuses/penalties for special events.

        Bonuses (each +5):
        - Golden cross in BTC
        - 3+ assets oversold with bullish divergence

        Penalties (each -5):
        - Volume spike with distribution pattern
        - Fear & Greed > 75 (extreme greed)

        Returns:
            Tuple of (total bonus/penalty value, events dict)
        """
        events = self.mock_data.detect_special_events()

        bonus_value = 0
        bonus_value += len(events["bonuses"]) * 5
        bonus_value -= len(events["penalties"]) * 5

        # Cap at ±10 to avoid breaking score logic
        bonus_value = max(-10, min(10, bonus_value))

        return bonus_value, events

    def _get_state_text(self, score: float) -> str:
        """Map score to text state using thresholds."""
        for min_val, max_val, text in self.STATE_THRESHOLDS:
            if min_val <= score <= max_val:
                return text
        return "Neutro - entradas seletivas"  # Fallback

    def _format_summary(
        self,
        score: float,
        state: str,
        btc_health: Dict[str, Any],
        alts_health: Dict[str, Any],
    ) -> str:
        """
        Format one-line summary for NPC card.

        Format: "Score: XX/100 - Estado. RSI: BTC XX | ETH XX | SOL XX"
        """
        # Get RSI values from alts_health
        rsi_values = alts_health.get("rsi_values", {})

        # Format RSI string (first 3 assets)
        rsi_parts = []
        for symbol, rsi in list(rsi_values.items())[:3]:
            asset = symbol.replace("USDT", "")
            rsi_parts.append(f"{asset} {rsi}")

        rsi_str = " | ".join(rsi_parts) if rsi_parts else "N/A"

        return f"Score: {int(score)}/100 - {state}. RSI(1h): {rsi_str}"
