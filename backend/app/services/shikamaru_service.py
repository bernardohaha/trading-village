"""Shikamaru portfolio calculations."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, Dict, List, Tuple

from sqlalchemy.orm import Session

from app.database.models import AccountSnapshot, BalanceSnapshot, NPCState


def _to_float(value: Any) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def normalize_balances(account: Dict[str, Any]) -> List[Dict[str, Any]]:
    balances: List[Dict[str, Any]] = []
    for entry in account.get("balances", []):
        asset = entry.get("asset")
        free = _to_float(entry.get("free"))
        locked = _to_float(entry.get("locked"))
        total = free + locked
        if asset and total > 0:
            balances.append(
                {
                    "asset": asset,
                    "free": free,
                    "locked": locked,
                    "total": total,
                }
            )
    return balances


def build_price_map(tickers: List[Dict[str, Any]]) -> Dict[str, float]:
    prices: Dict[str, float] = {}
    for ticker in tickers:
        symbol = ticker.get("symbol")
        price = _to_float(ticker.get("price"))
        if symbol:
            prices[symbol] = price
    return prices


def calculate_equity_usd(
    balances: List[Dict[str, Any]],
    prices: Dict[str, float],
) -> Tuple[float, List[Dict[str, Any]]]:
    holdings: List[Dict[str, Any]] = []
    total_equity = 0.0
    stable_assets = {"USDT", "USDC", "BUSD", "FDUSD", "TUSD"}
    for balance in balances:
        asset = balance["asset"]
        total = balance["total"]
        if asset in stable_assets:
            usd_value = total
        else:
            symbol = f"{asset}USDT"
            price = prices.get(symbol)
            if price is None:
                continue
            usd_value = total * price
        total_equity += usd_value
        holdings.append(
            {
                "asset": asset,
                "free": balance["free"],
                "locked": balance["locked"],
                "total": total,
                "usd_value": usd_value,
            }
        )
    holdings.sort(key=lambda item: item["usd_value"], reverse=True)
    return total_equity, holdings


def calculate_pnl_24h(db: Session, current_equity: float) -> Tuple[float, float]:
    cutoff = datetime.utcnow() - timedelta(hours=24)
    snapshot = (
        db.query(AccountSnapshot)
        .filter(AccountSnapshot.created_at <= cutoff)
        .order_by(AccountSnapshot.created_at.desc())
        .first()
    )
    if not snapshot or snapshot.total_equity_usd <= 0:
        return 0.0, 0.0
    pnl_usd = current_equity - snapshot.total_equity_usd
    pnl_percent = (pnl_usd / snapshot.total_equity_usd) * 100
    return pnl_usd, pnl_percent


def build_summary(
    equity: float,
    pnl_percent: float,
    pnl_usd: float,
    open_orders: int,
) -> str:
    return (
        f"Equity ${equity:,.2f}. 24h {pnl_percent:+.2f}%. "
        f"PnL ${pnl_usd:+,.2f}. Ordens {open_orders}."
    )


def update_shikamaru_state(
    db: Session,
    equity_usd: float,
    pnl_percent: float,
    pnl_usd: float,
    open_orders: int,
    trades_24h: int,
    holdings: List[Dict[str, Any]],
) -> None:
    summary = build_summary(equity_usd, pnl_percent, pnl_usd, open_orders)
    data = {
        "equity_usd": equity_usd,
        "pnl_24h_percent": pnl_percent,
        "pnl_24h_usd": pnl_usd,
        "open_orders": open_orders,
        "trades_24h": trades_24h,
        "top_holdings": holdings[:5],
    }

    existing = db.query(NPCState).filter(NPCState.npc_name == "shikamaru").first()
    if existing:
        existing.summary = summary
        existing.data = data
        existing.last_updated = datetime.utcnow()
    else:
        db.add(
            NPCState(
                npc_name="shikamaru",
                summary=summary,
                data=data,
                last_updated=datetime.utcnow(),
            )
        )


def persist_snapshots(
    db: Session,
    snapshot: AccountSnapshot,
    holdings: List[Dict[str, Any]],
) -> None:
    db.add(snapshot)
    db.flush()
    for holding in holdings:
        db.add(
            BalanceSnapshot(
                snapshot_id=snapshot.id,
                asset=holding["asset"],
                free=holding["free"],
                locked=holding["locked"],
                usd_value=holding["usd_value"],
            )
        )
