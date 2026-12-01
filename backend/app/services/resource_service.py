"""
Service de gestion des ressources pédagogiques.
Gère l'upload, la recherche, la validation et la consultation.
"""
import math
from typing import Any

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import and_, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.resource import Resource, ResourceStatus
from app.models.user import User
from app.schemas.resource import (
    PaginatedResources,
    ResourceAdminUpdate,
    ResourceCreate,
    ResourceSearchParams,
    ResourceSummary,
)
from app.utils.file_validation import detect_mime_type, validate_pdf_not_encrypted
from app.utils.slugify import make_unique_slug, slugify
from app.utils.storage import delete_file, get_presigned_url, upload_file


async def _get_existing_slugs(db: AsyncSession) -> set[str]:
    result = await db.execute(select(Resource.slug))
    return {row[0] for row in result.fetchall()}


async def create_resource(
    data: ResourceCreate,
    file: UploadFile,
    contributor: User,
    db: AsyncSession,
) -> Resource:
    """
    Crée une nouvelle ressource :
    1. Valide le fichier (taille, MIME, non chiffré)
    2. Upload sur MinIO
    3. Persiste les métadonnées en base
    """
    file_data = await file.read()

    # Validation du fichier et upload
    try:
        mime_type = detect_mime_type(file_data)
        validate_pdf_not_encrypted(file_data)
        object_key, file_size = upload_file(
            file_data=file_data,
            filename=file.filename or "document.pdf",
            mime_type=mime_type,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    # Génération du slug unique
    existing_slugs = await _get_existing_slugs(db)
    slug = make_unique_slug(data.title, existing_slugs)

    resource = Resource(
        course_id=data.course_id,
        academic_year_id=data.academic_year_id,
        contributor_id=contributor.id,
        title=data.title,
        slug=slug,
        resource_type=data.resource_type,
        session=data.session,
        composition_year=data.composition_year,
        description=data.description,
        file_path=object_key,
        file_size=file_size,
        mime_type=mime_type,
        original_filename=file.filename,
        status=ResourceStatus.pending,
    )
    db.add(resource)
    await db.flush()
    await db.refresh(resource, ["contributor"])
    return resource


async def search_resources(
    params: ResourceSearchParams,
    db: AsyncSession,
) -> PaginatedResources:
    """
    Recherche de ressources avec filtres multiples et pagination.
    La recherche texte porte sur le titre, le nom et le code de l'UE.
    """
    from app.models.course import Course
    from app.models.academic import Semester, AcademicLevel

    # Construction de la requête de base
    stmt = (
        select(Resource)
        .join(Course, Resource.course_id == Course.id)
        .join(Semester, Course.semester_id == Semester.id)
        .join(AcademicLevel, Semester.academic_level_id == AcademicLevel.id)
        .where(Resource.status == params.status)
    )

    # Filtres optionnels
    if params.q:
        pattern = f"%{params.q}%"
        stmt = stmt.where(
            or_(
                Resource.title.ilike(pattern),
                Course.name.ilike(pattern),
                Course.code.ilike(pattern),
            )
        )
    if params.course_id:
        stmt = stmt.where(Resource.course_id == params.course_id)
    if params.semester_id:
        stmt = stmt.where(Course.semester_id == params.semester_id)
    if params.academic_level_id:
        stmt = stmt.where(Semester.academic_level_id == params.academic_level_id)
    if params.program_id:
        stmt = stmt.where(AcademicLevel.program_id == params.program_id)
    if params.academic_year_id:
        stmt = stmt.where(Resource.academic_year_id == params.academic_year_id)
    if params.resource_type:
        stmt = stmt.where(Resource.resource_type == params.resource_type)
    if params.composition_year:
        stmt = stmt.where(Resource.composition_year == params.composition_year)

    # Comptage total pour la pagination
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = (await db.execute(count_stmt)).scalar_one()

    # Pagination
    offset = (params.page - 1) * params.page_size
    stmt = stmt.order_by(Resource.created_at.desc()).offset(offset).limit(params.page_size)

    result = await db.execute(stmt)
    resources = result.scalars().all()

    return PaginatedResources(
        total=total,
        page=params.page,
        page_size=params.page_size,
        pages=math.ceil(total / params.page_size) if total else 0,
        items=[ResourceSummary.model_validate(r) for r in resources],
    )


async def get_resource_detail(resource_id: int, db: AsyncSession) -> Resource:
    """Charge une ressource avec son contributeur. Incrémente view_count."""
    result = await db.execute(
        select(Resource)
        .options(selectinload(Resource.contributor))
        .where(Resource.id == resource_id)
    )
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Ressource introuvable.")

    # Incrément non bloquant du compteur de vues sans expirer l'objet ORM
    await db.execute(
        update(Resource)
        .where(Resource.id == resource_id)
        .values(view_count=Resource.view_count + 1)
        .execution_options(synchronize_session=False)
    )
    resource.view_count = (resource.view_count or 0) + 1
    return resource


async def get_preview_url(resource_id: int, user: User, db: AsyncSession) -> str:
    """
    Génère une URL de prévisualisation inline sans incrémenter le compteur
    de téléchargements.
    """
    from app.models.user import UserRole

    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource or (
        resource.status != ResourceStatus.approved and user.role != UserRole.admin
    ):
        raise HTTPException(status_code=404, detail="Ressource introuvable ou non publiée.")

    return get_presigned_url(resource.file_path, download=False)


async def get_download_url(resource_id: int, user: User, db: AsyncSession) -> str:
    """
    Génère une URL pré-signée pour télécharger une ressource et
    enregistre le téléchargement dans l'historique.
    """
    from app.models.interaction import Download

    result = await db.execute(
        select(Resource).where(
            and_(Resource.id == resource_id, Resource.status == ResourceStatus.approved)
        )
    )
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Ressource introuvable ou non publiée.")

    # URL pré-signée en mode téléchargement (attachment)
    url = get_presigned_url(resource.file_path, download=True)

    # Incrément du compteur de téléchargements
    await db.execute(
        update(Resource)
        .where(Resource.id == resource_id)
        .values(download_count=Resource.download_count + 1)
    )

    # Enregistrement dans l'historique
    db.add(Download(user_id=user.id, resource_id=resource_id))
    await db.flush()

    return url


async def admin_update_resource(
    resource_id: int,
    data: ResourceAdminUpdate,
    db: AsyncSession,
) -> Resource:
    """Mise à jour par l'admin (statut, rejection_reason, métadonnées)."""
    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Ressource introuvable.")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(resource, field, value)

    await db.flush()
    return resource


async def delete_resource(resource_id: int, db: AsyncSession) -> None:
    """Supprime une ressource et son fichier associé."""
    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Ressource introuvable.")

    # Suppression du fichier sur MinIO
    delete_file(resource.file_path)

    await db.delete(resource)
    await db.flush()
