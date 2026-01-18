"""Migration script to add trade_fragments and partial_orders tables."""

import sys
from pathlib import Path

# Add parent directory to path to import app modules
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database.connection import engine
from app.database.models import Base, TradeFragment, PartialOrder


def migrate():
    """Create trade_fragments and partial_orders tables."""
    print("Creating trade_fragments and partial_orders tables...")

    # Create only the new tables
    Base.metadata.create_all(bind=engine, tables=[
        TradeFragment.__table__,
        PartialOrder.__table__
    ])

    print("Migration complete! Tables created:")
    print("  - trade_fragments")
    print("  - partial_orders")


if __name__ == "__main__":
    migrate()
