"""
Service de statistiques pour le tableau de bord administrateur.
"""
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.interaction import Download, Favorite, Report
from app.models.resource import Resource, ResourceStatus, ResourceType
from app.models.user import User, UserRole


async def get_dashboard_stats(db: AsyncSession) -> dict:
    """Retourne les compteurs globaux pour le tableau de bord admin."""

    async def count(model, *conditions):
        stmt = select(func.count()).select_from(model)
        for cond in conditions:
            stmt = stmt.where(cond)
        return (await db.execute(stmt)).scalar_one()

    total_users = await count(User)
    total_resources = await count(Resource)
    pending_resources = await count(Resource, Resource.status == ResourceStatus.pending)
    approved_resources = await count(Resource, Resource.status == ResourceStatus.approved)
    total_downloads = await count(Download)
    open_reports = await count(Report)

    # Répartition par type de ressource
    type_counts_result = await db.execute(
        select(Resource.resource_type, func.count())
        .where(Resource.status == ResourceStatus.approved)
        .group_by(Resource.resource_type)
    )
    type_distribution = {row[0].value: row[1] for row in type_counts_result.fetchall()}

    return {
        "total_users": total_users,
        "total_resources": total_resources,
        "pending_resources": pending_resources,
        "approved_resources": approved_resources,
        "total_downloads": total_downloads,
        "open_reports": open_reports,
        "type_distribution": type_distribution,
    }
