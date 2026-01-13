"""Seed mock data for testing Shikamaru (hybrid: real prices + mock balances)."""

import requests
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal, engine
from app.database.models import (
    Base,
    AccountSnapshot,
    BalanceSnapshot,
    OrderSnapshot,
    TradeSnapshot,
)


def fetch_real_prices():
    """Fetch real prices from Binance Public API."""
    symbols = ["BTCUSDT", "SOLUSDT", "SUIUSDT", "ETHUSDT"]
    prices = {}

    for symbol in symbols:
        try:
            url = f"https://api.binance.com/api/v3/ticker/24hr?symbol={symbol}"
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            data = response.json()

            prices[symbol] = {
                "price": float(data["lastPrice"]),
                "change_24h_pct": float(data["priceChangePercent"]),
                "volume": float(data["volume"]),
            }
            print(f"[OK] {symbol}: ${prices[symbol]['price']:,.2f} ({prices[symbol]['change_24h_pct']:+.2f}%)")
        except Exception as e:
            print(f"[ERROR] Failed to fetch {symbol}: {e}")
            # Fallback to hardcoded values
            fallback = {
                "BTCUSDT": {"price": 93390.94, "change_24h_pct": 2.17, "volume": 15661.97},
                "SOLUSDT": {"price": 142.90, "change_24h_pct": 0.65, "volume": 526425608.46},
                "SUIUSDT": {"price": 1.821, "change_24h_pct": 1.94, "volume": 38609215.80},
                "ETHUSDT": {"price": 3183.40, "change_24h_pct": 2.67, "volume": 279408.24},
            }
            prices[symbol] = fallback[symbol]

    return prices


def calculate_equity(balances, prices):
    """Calculate total equity in USD based on balances and prices."""
    equity = 0.0
    for asset, quantity in balances.items():
        if asset == "USDT":
            equity += quantity
        else:
            symbol = f"{asset}USDT"
            if symbol in prices:
                equity += quantity * prices[symbol]["price"]
    return equity


def clear_mock_data(db: Session):
    """Clear all mock data from tables."""
    print("\n[*] Clearing old mock data...")
    db.query(BalanceSnapshot).delete()
    db.query(OrderSnapshot).delete()
    db.query(TradeSnapshot).delete()
    db.query(AccountSnapshot).delete()
    db.commit()
    print("[OK] Old data cleared")


def seed_account_snapshots(db: Session, prices, mock_balances):
    """Create account snapshots for last 24h (one every 30 min = 48 snapshots)."""
    print("\n[*] Creating account snapshots (last 24h)...")

    current_equity = calculate_equity(mock_balances, prices)

    # Calculate equity 24h ago based on current prices and 24h change
    avg_change_pct = sum(p["change_24h_pct"] for p in prices.values()) / len(prices)
    equity_24h_ago = current_equity / (1 + avg_change_pct / 100)

    # Create 48 snapshots (1 every 30 min for last 24h)
    snapshots_count = 48
    now = datetime.utcnow()

    for i in range(snapshots_count - 1, -1, -1):
        timestamp = now - timedelta(minutes=30 * i)
        # Linear interpolation from 24h ago to now
        progress = (snapshots_count - 1 - i) / (snapshots_count - 1)
        equity = equity_24h_ago + (current_equity - equity_24h_ago) * progress

        snapshot = AccountSnapshot(
            total_equity_usd=equity,
            created_at=timestamp,
        )
        db.add(snapshot)

    db.commit()
    print(f"[OK] Created {snapshots_count} snapshots")
    print(f"  Equity 24h ago: ${equity_24h_ago:,.2f}")
    print(f"  Equity now: ${current_equity:,.2f}")
    print(f"  Change 24h: ${current_equity - equity_24h_ago:,.2f} ({avg_change_pct:+.2f}%)")

    return current_equity


def seed_balance_snapshots(db: Session, prices, mock_balances):
    """Create current balance snapshots."""
    print("\n[*] Creating balance snapshots...")

    # Get the most recent account snapshot
    latest_snapshot = db.query(AccountSnapshot).order_by(AccountSnapshot.created_at.desc()).first()

    if not latest_snapshot:
        print("[ERROR] No account snapshot found")
        return

    for asset, quantity in mock_balances.items():
        if asset == "USDT":
            usd_value = quantity
        else:
            symbol = f"{asset}USDT"
            usd_value = quantity * prices[symbol]["price"] if symbol in prices else 0.0

        balance = BalanceSnapshot(
            snapshot_id=latest_snapshot.id,
            asset=asset,
            free=quantity,
            locked=0.0,
            usd_value=usd_value,
            created_at=datetime.utcnow(),
        )
        db.add(balance)
        print(f"  {asset}: {quantity:.4f} (${usd_value:.2f})")

    db.commit()
    print("[OK] Balance snapshots created")


def seed_orders(db: Session, prices):
    """Create mock open orders."""
    print("\n[*] Creating mock orders...")

    orders_data = [
        {
            "symbol": "SOLUSDT",
            "side": "SELL",
            "order_type": "LIMIT",
            "status": "NEW",
            "price": prices["SOLUSDT"]["price"] * 1.05,  # 5% above current
            "orig_qty": 1.0,
            "executed_qty": 0.0,
        },
        {
            "symbol": "SUIUSDT",
            "side": "BUY",
            "order_type": "LIMIT",
            "status": "NEW",
            "price": prices["SUIUSDT"]["price"] * 0.95,  # 5% below current
            "orig_qty": 50.0,
            "executed_qty": 0.0,
        },
        {
            "symbol": "BTCUSDT",
            "side": "SELL",
            "order_type": "STOP_LOSS_LIMIT",
            "status": "NEW",
            "price": prices["BTCUSDT"]["price"] * 0.97,  # 3% below current
            "orig_qty": 0.005,
            "executed_qty": 0.0,
        },
    ]

    for i, order_data in enumerate(orders_data):
        order = OrderSnapshot(
            order_id=1000 + i,
            **order_data,
            created_at=datetime.utcnow() - timedelta(hours=i * 2),
        )
        db.add(order)
        print(f"  {order_data['side']} {order_data['symbol']} @ ${order_data['price']:.2f}")

    db.commit()
    print(f"[OK] Created {len(orders_data)} orders")


def seed_trades(db: Session, prices):
    """Create mock historical trades."""
    print("\n[*] Creating mock trades...")

    trades_data = [
        # Recent BUY trades
        {"symbol": "SUIUSDT", "side": "BUY", "qty": 100, "price": prices["SUIUSDT"]["price"] * 0.98, "days_ago": 1},
        {"symbol": "SOLUSDT", "side": "BUY", "qty": 1.5, "price": prices["SOLUSDT"]["price"] * 0.97, "days_ago": 2},
        {"symbol": "ETHUSDT", "side": "BUY", "qty": 0.3, "price": prices["ETHUSDT"]["price"] * 0.95, "days_ago": 3},
        # Some SELL trades
        {"symbol": "BTCUSDT", "side": "SELL", "qty": 0.005, "price": prices["BTCUSDT"]["price"] * 1.02, "days_ago": 3},
        {"symbol": "SUIUSDT", "side": "SELL", "qty": 50, "price": prices["SUIUSDT"]["price"] * 1.01, "days_ago": 4},
        # Older trades
        {"symbol": "SOLUSDT", "side": "BUY", "qty": 1.0, "price": prices["SOLUSDT"]["price"] * 0.90, "days_ago": 5},
        {"symbol": "SUIUSDT", "side": "BUY", "qty": 100, "price": prices["SUIUSDT"]["price"] * 0.92, "days_ago": 6},
        {"symbol": "ETHUSDT", "side": "SELL", "qty": 0.2, "price": prices["ETHUSDT"]["price"] * 0.98, "days_ago": 6},
        {"symbol": "BTCUSDT", "side": "BUY", "qty": 0.01, "price": prices["BTCUSDT"]["price"] * 0.88, "days_ago": 7},
        {"symbol": "SOLUSDT", "side": "SELL", "qty": 0.5, "price": prices["SOLUSDT"]["price"] * 0.95, "days_ago": 7},
    ]

    for i, trade_data in enumerate(trades_data):
        days_ago = trade_data.pop("days_ago")
        trade_time = datetime.utcnow() - timedelta(days=days_ago, hours=i % 24)
        quote_qty = trade_data["qty"] * trade_data["price"]

        trade = TradeSnapshot(
            trade_id=2000 + i,
            **trade_data,
            quote_qty=quote_qty,
            trade_time=trade_time,
            created_at=trade_time,
        )
        db.add(trade)

    db.commit()
    print(f"[OK] Created {len(trades_data)} trades")


def main():
    """Main seeding function."""
    print("=" * 60)
    print("SEEDING MOCK DATA (Hybrid: Real Prices + Mock Balances)")
    print("=" * 60)

    # Fetch real prices
    print("\n[*] Fetching real prices from Binance...")
    prices = fetch_real_prices()

    # Define mock balances
    mock_balances = {
        "BTC": 0.01,      # ~$934
        "SOL": 2.0,       # ~$286
        "SUI": 100.0,     # ~$182
        "ETH": 0.5,       # ~$1,592
        "USDT": 50.0,     # $50
    }

    print("\n[*] Mock portfolio:")
    for asset, qty in mock_balances.items():
        print(f"  {asset}: {qty}")

    # Database operations
    db = SessionLocal()
    try:
        clear_mock_data(db)
        current_equity = seed_account_snapshots(db, prices, mock_balances)
        seed_balance_snapshots(db, prices, mock_balances)
        seed_orders(db, prices)
        seed_trades(db, prices)

        print("\n" + "=" * 60)
        print(f"[OK] SEEDING COMPLETE - Total Equity: ${current_equity:,.2f}")
        print("=" * 60)
        print("\n[!] Next steps:")
        print("  1. Run ShikamaruService to generate summary")
        print("  2. Check API: GET /api/npcs/shikamaru")
        print("  3. View in frontend\n")
    except Exception as e:
        print(f"\n[ERROR] Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
