"""Binance data collector (read-only)."""

from typing import Any, Dict, List

from binance.client import Client

from app.config import settings


class BinanceCollector:
    """Simple wrapper around python-binance client."""

    def __init__(self) -> None:
        if not settings.binance_api_key or not settings.binance_api_secret:
            raise ValueError("Binance API keys are missing in environment.")
        self.client = Client(settings.binance_api_key, settings.binance_api_secret)

    def fetch_account(self) -> Dict[str, Any]:
        return self.client.get_account()

    def fetch_all_tickers(self) -> List[Dict[str, Any]]:
        return self.client.get_all_tickers()

    def fetch_open_orders(self) -> List[Dict[str, Any]]:
        return self.client.get_open_orders()

    def fetch_recent_trades(self, symbol: str, start_time_ms: int) -> List[Dict[str, Any]]:
        return self.client.get_my_trades(symbol=symbol, startTime=start_time_ms)
