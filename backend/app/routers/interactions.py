"""
Routes d'interactions étudiant : favoris, signalements, évaluations, historique.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_student
from app.models.interaction import Download, Favorite, Rating, Report
from app.models.user import User
from app.schemas.interaction import (
    DownloadRead,
    FavoriteRead,
    FavoriteToggle,
    RatingCreate,
    RatingRead,
    ReportCreate,
    ReportRead,
)

router = APIRouter(prefix="/me", tags=["Interactions étudiant"])


# ── Téléchargements ───────────────────────────────────────────────────────────

@router.get("/downloads", response_model=list[DownloadRead])
async def get_my_downloads(
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """Retourne l'historique des téléchargements de l'étudiant connecté."""
    result = await db.execute(
        select(Download)
        .where(Download.user_id == current_user.id)
        .order_by(Download.downloaded_at.desc())
        .limit(100)
    )
    return result.scalars().all()


# ── Favoris ───────────────────────────────────────────────────────────────────

@router.get("/favorites", response_model=list[FavoriteRead])
async def get_favorites(
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Favorite).where(Favorite.user_id == current_user.id)
    )
    return result.scalars().all()


@router.post("/favorites", response_model=FavoriteRead, status_code=201)
async def add_favorite(
    data: FavoriteToggle,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    # Vérifier l'absence de doublon
    existing = await db.execute(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.resource_id == data.resource_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Déjà dans les favoris.")
    fav = Favorite(user_id=current_user.id, resource_id=data.resource_id)
    db.add(fav)
    await db.flush()
    return fav


@router.delete("/favorites/{resource_id}", status_code=204)
async def remove_favorite(
    resource_id: int,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Favorite).where(
            Favorite.user_id == current_user.id,
            Favorite.resource_id == resource_id,
        )
    )
    fav = result.scalar_one_or_none()
    if not fav:
        raise HTTPException(status_code=404, detail="Favori introuvable.")
    await db.delete(fav)


# ── Signalements ──────────────────────────────────────────────────────────────

@router.post("/reports", response_model=ReportRead, status_code=201)
async def create_report(
    data: ReportCreate,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    report = Report(user_id=current_user.id, **data.model_dump())
    db.add(report)
    await db.flush()
    return report


@router.get("/reports", response_model=list[ReportRead])
async def my_reports(
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Report).where(Report.user_id == current_user.id)
    )
    return result.scalars().all()


# ── Évaluations ───────────────────────────────────────────────────────────────

@router.post("/ratings", response_model=RatingRead, status_code=201)
async def rate_resource(
    data: RatingCreate,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(
        select(Rating).where(
            Rating.user_id == current_user.id,
            Rating.resource_id == data.resource_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=409,
            detail="Vous avez déjà évalué cette ressource.",
        )
    rating = Rating(user_id=current_user.id, **data.model_dump())
    db.add(rating)
    await db.flush()
    return rating
