"""API routes for Trade Fragments and Partial Orders."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.database.connection import get_db
from app.database.models import TradeFragment, PartialOrder
from app.services.trades.trade_fragment_service import TradeFragmentService

router = APIRouter(prefix="/api/trades", tags=["trades"])


# Request Models
class CreateTradeRequest(BaseModel):
    """Request model for creating a manual trade."""
    asset: str
    capital_invested: float
    entry_price: float


class CreateOrderRequest(BaseModel):
    """Request model for creating a partial order."""
    target_price: float
    percentage: float


class ExecuteOrderRequest(BaseModel):
    """Request model for executing an order."""
    execution_price: float


# Routes
@router.post("")
def create_trade(request: CreateTradeRequest, db: Session = Depends(get_db)):
    """Create manual trade fragment."""
    try:
        result = TradeFragmentService.create_manual_trade(
            db, request.asset, request.capital_invested, request.entry_price
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/import")
def import_from_binance(db: Session = Depends(get_db)):
    """Import trades from Binance (one-time)."""
    try:
        count = TradeFragmentService.import_from_binance(db)
        return {"imported": count}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("")
def list_trades(status: Optional[str] = None, db: Session = Depends(get_db)):
    """List trade fragments."""
    try:
        query = db.query(TradeFragment)
        if status:
            query = query.filter(TradeFragment.status == status)

        fragments = query.order_by(TradeFragment.created_at.desc()).all()

        # Enrich each with stats
        results = []
        for f in fragments:
            try:
                stats = TradeFragmentService.get_fragment_with_stats(db, f.id)
                results.append(stats)
            except Exception:
                # Skip fragments with errors
                continue

        return results
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{fragment_id}")
def get_trade(fragment_id: int, db: Session = Depends(get_db)):
    """Get single trade fragment with all orders."""
    try:
        result = TradeFragmentService.get_fragment_with_stats(db, fragment_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{fragment_id}/orders")
def create_order(fragment_id: int, request: CreateOrderRequest, db: Session = Depends(get_db)):
    """Create partial order for fragment."""
    try:
        order = TradeFragmentService.create_partial_order(
            db, fragment_id, request.target_price, request.percentage
        )
        return order
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{fragment_id}/orders/{order_id}")
def execute_order(fragment_id: int, order_id: int, request: ExecuteOrderRequest, db: Session = Depends(get_db)):
    """Execute a pending order."""
    try:
        order = TradeFragmentService.execute_order(db, order_id, request.execution_price)
        return order
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{fragment_id}/orders/{order_id}")
def cancel_order(fragment_id: int, order_id: int, db: Session = Depends(get_db)):
    """Cancel a pending order."""
    try:
        order = db.query(PartialOrder).filter(PartialOrder.id == order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.status != 'pending':
            raise HTTPException(status_code=400, detail="Only pending orders can be cancelled")

        order.status = 'cancelled'
        db.commit()
        return {"status": "cancelled"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/stats/summary")
def get_summary_stats(db: Session = Depends(get_db)):
    """Get overall summary stats."""
    try:
        return TradeFragmentService.get_summary_stats(db)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/stats/daily")
def get_daily_stats(db: Session = Depends(get_db)):
    """Get daily PNL stats."""
    try:
        return TradeFragmentService.get_daily_stats(db)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
