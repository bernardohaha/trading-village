"""Trade Fragment Service - Core business logic for trade fragments and partial orders."""

from datetime import datetime
from typing import Dict, Any
from sqlalchemy.orm import Session

from app.database.models import TradeFragment, PartialOrder


class TradeFragmentService:
    """Service for managing trade fragments and partial orders."""

    @staticmethod
    def create_manual_trade(db: Session, asset: str, capital_invested: float, entry_price: float) -> Dict[str, Any]:
        """
        Create a manual trade fragment.

        Args:
            db: Database session
            asset: Asset symbol (e.g., 'SUI', 'SOL')
            capital_invested: Initial capital in EUR
            entry_price: Entry price per unit

        Returns:
            Fragment with enriched stats
        """
        quantity = capital_invested / entry_price

        fragment = TradeFragment(
            asset=asset.upper(),
            capital_invested=capital_invested,
            entry_price=entry_price,
            quantity=quantity,
            entry_timestamp=datetime.utcnow(),
            source='manual',
            status='open'
        )
        db.add(fragment)
        db.commit()
        db.refresh(fragment)

        return TradeFragmentService.get_fragment_with_stats(db, fragment.id)

    @staticmethod
    def import_from_binance(db: Session) -> int:
        """
        One-time import of Binance trade history.

        Reads from TradeSnapshot table and creates TradeFragments for BUY trades
        that haven't been imported yet.

        Args:
            db: Database session

        Returns:
            Count of imported trades
        """
        # TODO: Implement Binance import
        # For MVP, return 0 - will implement when Binance collector is ready
        return 0

    @staticmethod
    def get_fragment_with_stats(db: Session, fragment_id: int) -> Dict[str, Any]:
        """
        Get fragment enriched with current stats.

        Args:
            db: Database session
            fragment_id: Fragment ID

        Returns:
            Dict with fragment and calculated stats

        Raises:
            ValueError: If fragment not found
        """
        fragment = db.query(TradeFragment).filter(TradeFragment.id == fragment_id).first()
        if not fragment:
            raise ValueError("Fragment not found")

        # Get current price
        current_price = TradeFragmentService._get_current_price(db, fragment.asset)

        # Calculate remaining quantity
        remaining_qty = TradeFragmentService._calculate_remaining_quantity(db, fragment)

        # Calculate P&L
        current_value = remaining_qty * current_price
        executed_pnl = sum([o.pnl_eur for o in fragment.orders if o.status == 'executed' and o.pnl_eur is not None])
        unrealized_pnl = (current_price - fragment.entry_price) * remaining_qty
        total_pnl = executed_pnl + unrealized_pnl
        pnl_pct = (total_pnl / fragment.capital_invested) * 100 if fragment.capital_invested > 0 else 0

        return {
            "fragment": fragment,
            "current_price": current_price,
            "remaining_quantity": remaining_qty,
            "current_value": current_value,
            "total_pnl_eur": total_pnl,
            "total_pnl_pct": pnl_pct,
            "executed_pnl_eur": executed_pnl,
            "unrealized_pnl_eur": unrealized_pnl,
            "orders": fragment.orders
        }

    @staticmethod
    def create_partial_order(db: Session, fragment_id: int, target_price: float, percentage: float) -> PartialOrder:
        """
        Create a partial sell order.

        Args:
            db: Database session
            fragment_id: Fragment ID
            target_price: Target sell price
            percentage: Percentage of remaining position to sell (1-100)

        Returns:
            Created PartialOrder

        Raises:
            ValueError: If fragment not found or invalid parameters
        """
        fragment = db.query(TradeFragment).filter(TradeFragment.id == fragment_id).first()
        if not fragment:
            raise ValueError("Fragment not found")

        if fragment.status != 'open':
            raise ValueError("Cannot create order for closed fragment")

        if percentage <= 0 or percentage > 100:
            raise ValueError("Percentage must be between 1 and 100")

        # Calculate remaining quantity
        remaining_qty = TradeFragmentService._calculate_remaining_quantity(db, fragment)

        if remaining_qty <= 0:
            raise ValueError("No remaining quantity to sell")

        # Calculate quantity to sell
        quantity_to_sell = remaining_qty * (percentage / 100)

        order = PartialOrder(
            fragment_id=fragment_id,
            target_price=target_price,
            percentage=percentage,
            quantity_to_sell=quantity_to_sell,
            status='pending'
        )
        db.add(order)
        db.commit()
        db.refresh(order)

        return order

    @staticmethod
    def execute_order(db: Session, order_id: int, execution_price: float) -> PartialOrder:
        """
        Manually execute a pending order.

        Args:
            db: Database session
            order_id: Order ID
            execution_price: Actual execution price

        Returns:
            Updated PartialOrder

        Raises:
            ValueError: If order not found or not pending
        """
        order = db.query(PartialOrder).filter(PartialOrder.id == order_id).first()
        if not order:
            raise ValueError("Order not found")

        if order.status != 'pending':
            raise ValueError("Order is not pending")

        fragment = order.fragment

        # Update order
        order.status = 'executed'
        order.executed_at = datetime.utcnow()
        order.execution_price = execution_price
        order.execution_quantity = order.quantity_to_sell
        order.pnl_eur = (execution_price - fragment.entry_price) * order.quantity_to_sell

        # Check if fragment is fully sold
        remaining = TradeFragmentService._calculate_remaining_quantity(db, fragment)
        if remaining < 0.0001:  # Account for float precision
            fragment.status = 'closed'
            fragment.closed_at = datetime.utcnow()

        db.commit()
        db.refresh(order)
        db.refresh(fragment)

        return order

    @staticmethod
    def _get_current_price(db: Session, asset: str) -> float:
        """
        Get latest price for asset.

        For MVP, returns mock price. Later will integrate with price_snapshots table
        or real-time Binance collector.

        Args:
            db: Database session
            asset: Asset symbol

        Returns:
            Current price
        """
        # TODO: Integrate with price_snapshots or Binance API
        # Mock prices for common assets
        mock_prices = {
            'SUI': 2.0,
            'SOL': 150.0,
            'BTC': 45000.0,
            'ETH': 3000.0
        }
        return mock_prices.get(asset, 1.0)

    @staticmethod
    def _calculate_remaining_quantity(db: Session, fragment: TradeFragment) -> float:
        """
        Calculate remaining quantity after executed orders.

        Args:
            db: Database session
            fragment: TradeFragment instance

        Returns:
            Remaining quantity
        """
        executed_orders = db.query(PartialOrder).filter(
            PartialOrder.fragment_id == fragment.id,
            PartialOrder.status == 'executed'
        ).all()

        sold_quantity = sum([o.execution_quantity for o in executed_orders if o.execution_quantity is not None])
        return fragment.quantity - sold_quantity

    @staticmethod
    def get_daily_stats(db: Session) -> Dict[str, Any]:
        """
        Get aggregated daily stats.

        Args:
            db: Database session

        Returns:
            Dict with daily stats
        """
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

        # Orders executed today
        executed_today = db.query(PartialOrder).filter(
            PartialOrder.status == 'executed',
            PartialOrder.executed_at >= today_start
        ).all()

        pnl_today = sum([o.pnl_eur for o in executed_today if o.pnl_eur is not None])

        return {
            "pnl_today_eur": pnl_today,
            "orders_executed_today": len(executed_today)
        }

    @staticmethod
    def get_summary_stats(db: Session) -> Dict[str, Any]:
        """
        Get overall summary stats for Sasuke.

        Args:
            db: Database session

        Returns:
            Dict with summary stats
        """
        open_orders_count = db.query(PartialOrder).filter(PartialOrder.status == 'pending').count()
        open_fragments_count = db.query(TradeFragment).filter(TradeFragment.status == 'open').count()

        daily = TradeFragmentService.get_daily_stats(db)

        return {
            "open_orders_count": open_orders_count,
            "open_fragments_count": open_fragments_count,
            "pnl_today_eur": daily["pnl_today_eur"],
            "pnl_today_pct": 0  # Calculate later if needed
        }
