"""Manual script to update NPC states."""

from app.database.connection import SessionLocal
from app.jobs.npc_updater import NPCUpdater


def main():
    """Update all NPC states."""
    db = SessionLocal()
    try:
        updater = NPCUpdater(db)
        updater.update_all()
    except Exception as e:
        print(f"\n[ERROR] Error updating NPCs: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
