"""Initialize the SQLite database and seed base NPC states."""

from datetime import datetime

from app.database.connection import engine, SessionLocal
from app.database.models import Base, NPCState


DEFAULT_NPCS = [
    {
        "npc_name": "shikamaru",
        "summary": "Equity $0. 24h 0%. PnL $0. Ordens 0.",
    },
    {
        "npc_name": "itachi",
        "summary": "Fear & Greed 50/100. Risco macro neutro.",
    },
    {
        "npc_name": "tanjiro",
        "summary": "Mercado neutro. RSI(1h): BTC 50 | SOL 50 | SUI 50.",
    },
    {
        "npc_name": "levi",
        "summary": "Hoje: 0 setups. Alvo +$20. Estado OFF.",
    },
    {
        "npc_name": "sung-jin-woo",
        "summary": "SUI neutro. Sinal WAIT.",
    },
    {
        "npc_name": "gojo",
        "summary": "SOL neutro. Sinal WAIT.",
    },
    {
        "npc_name": "eren",
        "summary": "BTC neutro. Vol moderada.",
    },
]


def main() -> None:
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        for npc in DEFAULT_NPCS:
            existing = (
                db.query(NPCState)
                .filter(NPCState.npc_name == npc["npc_name"])
                .first()
            )
            if existing:
                continue
            db.add(
                NPCState(
                    npc_name=npc["npc_name"],
                    summary=npc["summary"],
                    last_updated=datetime.utcnow(),
                )
            )
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    main()
