"""Routes du tableau de bord administrateur."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_admin
from app.models.interaction import Report
from app.models.interaction import ReportStatus
from app.schemas.interaction import ReportRead
from app.services.stats_service import get_dashboard_stats

router = APIRouter(prefix="/admin", tags=["Administration"])


@router.get("/stats", dependencies=[Depends(get_admin)])
async def dashboard_stats(db: AsyncSession = Depends(get_db)):
    """[Admin] Statistiques globales de la plateforme."""
    return await get_dashboard_stats(db)


@router.get("/reports", response_model=list[ReportRead], dependencies=[Depends(get_admin)])
async def list_reports(
    status: ReportStatus = ReportStatus.open,
    db: AsyncSession = Depends(get_db),
):
    """[Admin] Liste les signalements par statut."""
    result = await db.execute(
        select(Report).where(Report.status == status).order_by(Report.created_at.desc())
    )
    return result.scalars().all()


@router.patch("/reports/{report_id}", response_model=ReportRead, dependencies=[Depends(get_admin)])
async def resolve_report(
    report_id: int,
    new_status: ReportStatus,
    admin_note: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """[Admin] Résout ou rejette un signalement."""
    result = await db.execute(select(Report).where(Report.id == report_id))
    report = result.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=404, detail="Signalement introuvable.")
    report.status = new_status
    if admin_note:
        report.admin_note = admin_note
    await db.flush()
    return report
