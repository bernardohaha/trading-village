"""Sasuke NPC Service - Order Manager."""

from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.database.models import TradeFragment
from app.services.trades.trade_fragment_service import TradeFragmentService


class SasukeService:
    """Sasuke - Order Manager NPC."""

    @staticmethod
    def generate_summary(db: Session) -> Dict[str, Any]:
        """
        Generate Sasuke NPC summary.

        Args:
            db: Database session

        Returns:
            Dict with npc_name, summary, and data
        """
        stats = TradeFragmentService.get_summary_stats(db)
        suggestions = SasukeService._generate_sell_suggestions(db)

        # Build summary string
        summary = f"{stats['open_orders_count']} ordens abertas • "
        summary += f"PNL hoje: {stats['pnl_today_eur']:+.0f}€ • "
        summary += f"{len(suggestions)} sugestões"

        data = {
            "open_orders_count": stats['open_orders_count'],
            "pnl_today_eur": stats['pnl_today_eur'],
            "pnl_today_pct": stats['pnl_today_pct'],
            "suggestions": suggestions,
            "total_fragments_open": stats['open_fragments_count']
        }

        return {
            "npc_name": "sasuke",
            "summary": summary,
            "data": data
        }

    @staticmethod
    def _generate_sell_suggestions(db: Session) -> List[Dict[str, Any]]:
        """
        Generate top 3 sell suggestions based on PNL.

        Args:
            db: Database session

        Returns:
            List of suggestions (max 3)
        """
        open_fragments = db.query(TradeFragment).filter(TradeFragment.status == 'open').all()

        suggestions = []
        for fragment in open_fragments:
            try:
                stats = TradeFragmentService.get_fragment_with_stats(db, fragment.id)
                pnl_pct = stats['total_pnl_pct']

                # Simple rule: suggest if PNL > 10%
                if pnl_pct > 10:
                    suggestions.append({
                        "fragment_id": fragment.id,
                        "asset": fragment.asset,
                        "pnl_pct": pnl_pct,
                        "message": f"{fragment.asset} está +{pnl_pct:.1f}% - considera vender parcialmente"
                    })
            except Exception:
                # Skip fragments with errors
                continue

        # Sort by PNL desc, return top 3
        suggestions.sort(key=lambda x: x['pnl_pct'], reverse=True)
        return suggestions[:3]
