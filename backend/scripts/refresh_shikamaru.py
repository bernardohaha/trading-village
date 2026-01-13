"""Fetch Binance data and refresh Shikamaru state."""

from datetime import datetime, timedelta

from app.collectors.binance_collector import BinanceCollector
from app.database.connection import SessionLocal, engine
from app.database.models import AccountSnapshot, OrderSnapshot, TradeSnapshot, Base
from app.services.shikamaru_service import (
    normalize_balances,
    build_price_map,
    calculate_equity_usd,
    calculate_pnl_24h,
    update_shikamaru_state,
    persist_snapshots,
)


def main() -> None:
    Base.metadata.create_all(bind=engine)

    collector = BinanceCollector()
    account = collector.fetch_account()
    tickers = collector.fetch_all_tickers()
    open_orders = collector.fetch_open_orders()

    balances = normalize_balances(account)
    prices = build_price_map(tickers)
    equity_usd, holdings = calculate_equity_usd(balances, prices)

    now = datetime.utcnow()
    snapshot = AccountSnapshot(total_equity_usd=equity_usd, created_at=now)

    db = SessionLocal()
    try:
        persist_snapshots(db, snapshot, holdings)
        pnl_usd, pnl_percent = calculate_pnl_24h(db, equity_usd)

        for order in open_orders:
            db.add(
                OrderSnapshot(
                    order_id=order.get("orderId"),
                    symbol=order.get("symbol", ""),
                    side=order.get("side", ""),
                    order_type=order.get("type", ""),
                    status=order.get("status", ""),
                    price=float(order.get("price") or 0),
                    orig_qty=float(order.get("origQty") or 0),
                    executed_qty=float(order.get("executedQty") or 0),
                )
            )

        trades_24h = 0
        since = now - timedelta(hours=24)
        since_ms = int(since.timestamp() * 1000)
        stable_assets = {"USDT", "USDC", "BUSD", "FDUSD", "TUSD"}
        top_assets = [
            h
            for h in holdings
            if h["asset"] not in stable_assets and h["usd_value"] > 0
        ][:5]

        for holding in top_assets:
            symbol = f'{holding["asset"]}USDT'
            try:
                trades = collector.fetch_recent_trades(symbol, since_ms)
            except Exception:
                continue
            trades_24h += len(trades)
            for trade in trades:
                side = "BUY" if trade.get("isBuyer") else "SELL"
                db.add(
                    TradeSnapshot(
                        trade_id=trade.get("id"),
                        symbol=trade.get("symbol", symbol),
                        side=side,
                        qty=float(trade.get("qty", 0)),
                        price=float(trade.get("price", 0)),
                        quote_qty=float(trade.get("quoteQty", 0)),
                        trade_time=datetime.utcfromtimestamp(
                            trade.get("time", 0) / 1000
                        ),
                    )
                )

        update_shikamaru_state(
            db,
            equity_usd=equity_usd,
            pnl_percent=pnl_percent,
            pnl_usd=pnl_usd,
            open_orders=len(open_orders),
            trades_24h=trades_24h,
            holdings=holdings,
        )
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    main()
