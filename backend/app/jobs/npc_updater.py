"""NPC State Updater Job - Updates all NPC summaries."""

from datetime import datetime
from sqlalchemy.orm import Session

from app.database.models import NPCState
from app.services.npcs.shikamaru_service import ShikamaruService
from app.services.npcs.tanjiro_service import TanjiroService
from app.services.npcs.sasuke_service import SasukeService


class NPCUpdater:
    """Manages updating all NPC states."""

    def __init__(self, db: Session):
        self.db = db

    def update_shikamaru(self) -> None:
        """Update Shikamaru's NPC state."""
        print("[*] Updating Shikamaru...")

        service = ShikamaruService(self.db)
        result = service.generate_summary()

        self._upsert_npc_state(
            npc_name="shikamaru",
            summary=result["summary"],
            data=result["data"],
        )

        print(f"[OK] Shikamaru updated: {result['summary']}")

    def update_tanjiro(self) -> None:
        """Update Tanjiro NPC (Market Health Dashboard)."""
        print("[*] Updating Tanjiro...")

        service = TanjiroService(self.db)
        result = service.generate_summary()

        self._upsert_npc_state(
            npc_name="tanjiro",
            summary=result["summary"],
            data=result["data"],
        )

        print(f"[OK] Tanjiro updated: {result['summary']}")

    def update_sasuke(self) -> None:
        """Update Sasuke NPC (Order Manager)."""
        print("[*] Updating Sasuke...")

        result = SasukeService.generate_summary(self.db)

        self._upsert_npc_state(
            npc_name="sasuke",
            summary=result["summary"],
            data=result["data"],
        )

        print(f"[OK] Sasuke updated: {result['summary']}")

    def update_all(self) -> None:
        """Update all NPCs."""
        print("\n" + "=" * 60)
        print("UPDATING ALL NPC STATES")
        print("=" * 60)

        self.update_shikamaru()
        self.update_tanjiro()
        self.update_sasuke()

        # Future NPCs will be added here:
        # self.update_itachi()
        # self.update_levi()
        # self.update_obito()
        # self.update_eren()
        # self.update_gojo()
        # self.update_sung_jin_woo()

        print("\n" + "=" * 60)
        print("[OK] ALL NPCs UPDATED")
        print("=" * 60 + "\n")

    def _upsert_npc_state(self, npc_name: str, summary: str, data: dict) -> None:
        """Insert or update NPC state in database."""
        existing = (
            self.db.query(NPCState)
            .filter(NPCState.npc_name == npc_name)
            .first()
        )

        if existing:
            existing.summary = summary
            existing.data = data
            existing.last_updated = datetime.utcnow()
        else:
            new_state = NPCState(
                npc_name=npc_name,
                summary=summary,
                data=data,
                last_updated=datetime.utcnow(),
            )
            self.db.add(new_state)

        self.db.commit()
