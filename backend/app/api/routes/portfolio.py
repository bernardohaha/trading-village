"""Portfolio endpoints (Shikamaru)."""

from typing import Any, Dict, List

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import NPCState

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


class Holding(BaseModel):
    asset: str
    total: float
    usd_value: float


class PortfolioResponse(BaseModel):
    equity_usd: float
    pnl_24h_percent: float
    pnl_24h_usd: float
    open_orders: int
    trades_24h: int
    top_holdings: List[Holding]


def _fallback() -> PortfolioResponse:
    return PortfolioResponse(
        equity_usd=0.0,
        pnl_24h_percent=0.0,
        pnl_24h_usd=0.0,
        open_orders=0,
        trades_24h=0,
        top_holdings=[],
    )


@router.get("", response_model=PortfolioResponse)
def get_portfolio(db: Session = Depends(get_db)) -> PortfolioResponse:
    row = db.query(NPCState).filter(NPCState.npc_name == "shikamaru").first()
    if not row or not row.data:
        return _fallback()
    data: Dict[str, Any] = row.data
    return PortfolioResponse(
        equity_usd=float(data.get("equity_usd", 0.0)),
        pnl_24h_percent=float(data.get("pnl_24h_percent", 0.0)),
        pnl_24h_usd=float(data.get("pnl_24h_usd", 0.0)),
        open_orders=int(data.get("open_orders", 0)),
        trades_24h=int(data.get("trades_24h", 0)),
        top_holdings=[
            Holding(
                asset=holding.get("asset", ""),
                total=float(holding.get("total", 0.0)),
                usd_value=float(holding.get("usd_value", 0.0)),
            )
            for holding in data.get("top_holdings", [])
        ],
    )
