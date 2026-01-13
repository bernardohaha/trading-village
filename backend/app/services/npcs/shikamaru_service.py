"""Shikamaru NPC Service - Portfolio Manager."""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.database.models import (
    AccountSnapshot,
    BalanceSnapshot,
    OrderSnapshot,
    TradeSnapshot,
)


class ShikamaruService:
    """Portfolio Manager - Tracks equity, P&L, orders, and top holdings."""

    def __init__(self, db: Session):
        self.db = db

    def generate_summary(self) -> Dict[str, Any]:
        """
        Generate Shikamaru's portfolio summary.

        Returns:
            dict with keys: summary (str), data (dict with detailed metrics)
        """
        # Get current equity
        current_snapshot = self._get_latest_snapshot()
        if not current_snapshot:
            return {
                "summary": "Sem dados de portfolio. Execute o seed script primeiro.",
                "data": None,
            }

        current_equity = current_snapshot.total_equity_usd

        # Get equity 24h ago for P&L calculation
        snapshot_24h_ago = self._get_snapshot_24h_ago()
        if snapshot_24h_ago:
            equity_24h_ago = snapshot_24h_ago.total_equity_usd
            pnl_24h = current_equity - equity_24h_ago
            pnl_24h_pct = (pnl_24h / equity_24h_ago * 100) if equity_24h_ago > 0 else 0
        else:
            pnl_24h = 0
            pnl_24h_pct = 0

        # Count open orders
        open_orders_count = self._count_open_orders()

        # Get top holdings
        top_holdings = self._get_top_holdings()

        # Format summary string
        summary = self._format_summary(
            equity=current_equity,
            pnl_24h=pnl_24h,
            pnl_24h_pct=pnl_24h_pct,
            orders_count=open_orders_count,
            top_holdings=top_holdings,
        )

        # Detailed data for future drill-down
        data = {
            "equity": current_equity,
            "pnl_24h": pnl_24h,
            "pnl_24h_pct": pnl_24h_pct,
            "open_orders": open_orders_count,
            "top_holdings": top_holdings,
            "updated_at": datetime.utcnow().isoformat(),
        }

        return {"summary": summary, "data": data}

    def _get_latest_snapshot(self) -> Optional[AccountSnapshot]:
        """Get the most recent account snapshot."""
        return (
            self.db.query(AccountSnapshot)
            .order_by(desc(AccountSnapshot.created_at))
            .first()
        )

    def _get_snapshot_24h_ago(self) -> Optional[AccountSnapshot]:
        """Get account snapshot from 24h ago (or closest available)."""
        cutoff_time = datetime.utcnow() - timedelta(hours=24)
        return (
            self.db.query(AccountSnapshot)
            .filter(AccountSnapshot.created_at <= cutoff_time)
            .order_by(desc(AccountSnapshot.created_at))
            .first()
        )

    def _count_open_orders(self) -> int:
        """Count currently open orders."""
        return (
            self.db.query(OrderSnapshot)
            .filter(OrderSnapshot.status == "NEW")
            .count()
        )

    def _get_top_holdings(self, limit: int = 3) -> list[Dict[str, Any]]:
        """
        Get top N holdings by USD value.

        Returns:
            List of dicts with keys: asset, quantity, usd_value
        """
        latest_snapshot = self._get_latest_snapshot()
        if not latest_snapshot:
            return []

        balances = (
            self.db.query(BalanceSnapshot)
            .filter(BalanceSnapshot.snapshot_id == latest_snapshot.id)
            .order_by(desc(BalanceSnapshot.usd_value))
            .limit(limit)
            .all()
        )

        return [
            {
                "asset": balance.asset,
                "quantity": balance.free,
                "usd_value": balance.usd_value,
            }
            for balance in balances
        ]

    def _format_summary(
        self,
        equity: float,
        pnl_24h: float,
        pnl_24h_pct: float,
        orders_count: int,
        top_holdings: list[Dict[str, Any]],
    ) -> str:
        """
        Format the summary string for display.

        Example: "Equity $3,044. 24h +2.1% (+$63). Ordens: 3. Top: ETH, BTC, SOL"
        """
        # Format PnL with sign
        pnl_sign = "+" if pnl_24h >= 0 else ""
        pnl_str = f"{pnl_sign}{pnl_24h_pct:.1f}% ({pnl_sign}${abs(pnl_24h):.0f})"

        # Extract top asset names
        top_assets = [h["asset"] for h in top_holdings[:3]]
        top_str = ", ".join(top_assets) if top_assets else "N/A"

        summary = (
            f"Equity ${equity:,.0f}. "
            f"24h {pnl_str}. "
            f"Ordens: {orders_count}. "
            f"Top: {top_str}"
        )

        return summary
