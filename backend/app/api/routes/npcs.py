"""NPC state endpoints."""

from datetime import datetime
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import NPCState
from app.services.npcs.sasuke_service import SasukeService

router = APIRouter(prefix="/api/npcs", tags=["npcs"])

DEFAULT_SUMMARIES: Dict[str, str] = {
    "shikamaru": "Equity $0. 24h 0%. PnL $0. Ordens 0.",
    "sasuke": "0 ordens abertas • PNL hoje: +0€ • 0 sugestões",
    "itachi": "Fear & Greed 50/100. Risco macro neutro.",
    "tanjiro": "Score: 50/100 - Neutro - entradas seletivas. RSI(1h): Aguardando dados",
    "levi": "Hoje: 0 setups. Alvo +$20. Estado OFF.",
    "sung-jin-woo": "SUI neutro. Sinal WAIT.",
    "gojo": "SOL neutro. Sinal WAIT.",
    "eren": "BTC neutro. Vol moderada.",
}


class NPCStateResponse(BaseModel):
    npc_name: str
    summary: str
    last_updated: datetime
    data: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(from_attributes=True)


def build_fallback(npc_name: str) -> NPCStateResponse:
    summary = DEFAULT_SUMMARIES.get(npc_name, "Em breve...")
    return NPCStateResponse(
        npc_name=npc_name,
        summary=summary,
        last_updated=datetime.utcnow(),
        data=None,
    )


@router.get("", response_model=list[NPCStateResponse])
def list_npcs(db: Session = Depends(get_db)) -> list[NPCStateResponse]:
    rows = db.query(NPCState).all()
    by_name = {row.npc_name: row for row in rows}
    result: list[NPCStateResponse] = []
    for npc_name in DEFAULT_SUMMARIES.keys():
        row = by_name.get(npc_name)
        if row:
            result.append(NPCStateResponse.model_validate(row))
        else:
            result.append(build_fallback(npc_name))
    return result


@router.get("/{npc_name}", response_model=NPCStateResponse)
def get_npc(npc_name: str, db: Session = Depends(get_db)) -> NPCStateResponse:
    normalized = npc_name.strip().lower()

    # Special handling for Sasuke (compute on-demand from trade fragments)
    if normalized == "sasuke":
        result = SasukeService.generate_summary(db)
        return NPCStateResponse(
            npc_name=result["npc_name"],
            summary=result["summary"],
            last_updated=datetime.utcnow(),
            data=result["data"]
        )

    # Default: check npc_state table
    row = db.query(NPCState).filter(NPCState.npc_name == normalized).first()
    if row:
        return NPCStateResponse.model_validate(row)
    return build_fallback(normalized)
