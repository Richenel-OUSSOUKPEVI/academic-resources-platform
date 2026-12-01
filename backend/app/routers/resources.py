"""
Routes des ressources pédagogiques.
Couvre : soumission, recherche, consultation, téléchargement, administration.
"""
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_admin, get_contributor, get_current_user, get_student
from app.models.resource import Resource, ResourceSession, ResourceStatus, ResourceType
from app.models.user import User, UserRole
from app.schemas.resource import (
    PaginatedResources,
    ResourceAdminUpdate,
    ResourceRead,
    ResourceSearchParams,
    ResourceSummary,
)
from app.services.resource_service import (
    admin_update_resource,
    create_resource,
    delete_resource,
    get_download_url,
    get_preview_url,
    get_resource_detail,
    search_resources,
)
from app.utils.storage import UPLOAD_DIR

router = APIRouter(prefix="/resources", tags=["Ressources"])


@router.get("/files/{subfolder}/{filename}")
async def serve_file(subfolder: str, filename: str, download: bool = False):
    """Sert un fichier localement quand MinIO n'est pas utilisé (inline pour prévisualisation, attachment pour téléchargement)."""
    file_path = UPLOAD_DIR / subfolder / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Fichier introuvable.")
    disposition = "attachment" if download else "inline"
    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        headers={"Content-Disposition": f'{disposition}; filename="{filename}"'},
    )


@router.get("/my", response_model=PaginatedResources)
async def my_resources(
    page: int = 1,
    page_size: int = 20,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """
    [Étudiant / Contributeur] Liste toutes les ressources soumises par
    l'utilisateur connecté, avec leur statut de validation (pending, approved, rejected).
    """
    import math

    offset = (page - 1) * page_size
    stmt = (
        select(Resource)
        .where(Resource.contributor_id == current_user.id)
        .order_by(Resource.created_at.desc())
    )
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = (await db.execute(count_stmt)).scalar_one()

    result = await db.execute(stmt.offset(offset).limit(page_size))
    items = result.scalars().all()

    return PaginatedResources(
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 0,
        items=[ResourceSummary.model_validate(r) for r in items],
    )


@router.get("/", response_model=PaginatedResources)
async def search(
    q: str | None = None,
    course_id: int | None = None,
    semester_id: int | None = None,
    academic_level_id: int | None = None,
    program_id: int | None = None,
    academic_year_id: int | None = None,
    resource_type: ResourceType | None = None,
    composition_year: int | None = None,
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """Recherche et filtrage des ressources publiées. Accessible à tous."""
    params = ResourceSearchParams(
        q=q,
        course_id=course_id,
        semester_id=semester_id,
        academic_level_id=academic_level_id,
        program_id=program_id,
        academic_year_id=academic_year_id,
        resource_type=resource_type,
        composition_year=composition_year,
        page=page,
        page_size=page_size,
        status=ResourceStatus.approved,
    )
    return await search_resources(params, db)


@router.get("/pending", response_model=PaginatedResources, dependencies=[Depends(get_admin)])
async def list_pending(
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """[Admin] Liste les ressources en attente de validation."""
    params = ResourceSearchParams(
        page=page,
        page_size=page_size,
        status=ResourceStatus.pending,
    )
    return await search_resources(params, db)


@router.get("/{resource_id}", response_model=ResourceRead)
async def get_resource(resource_id: int, db: AsyncSession = Depends(get_db)):
    """Détail d'une ressource. Incrémente le compteur de vues."""
    return await get_resource_detail(resource_id, db)


@router.get("/{resource_id}/preview")
async def preview_resource(
    resource_id: int,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """Génère une URL de prévisualisation inline (sans incrémenter les téléchargements)."""
    url = await get_preview_url(resource_id, current_user, db)
    return {"preview_url": url}


@router.get("/{resource_id}/download")
async def download_resource(
    resource_id: int,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """
    Génère une URL pré-signée (valable 15 min) pour télécharger le fichier.
    Enregistre le téléchargement dans l'historique.
    """
    url = await get_download_url(resource_id, current_user, db)
    return {"download_url": url}


@router.post("/", response_model=ResourceRead, status_code=201)
async def submit_resource(
    # Métadonnées envoyées en form-data pour accompagner le fichier
    course_id: int = Form(...),
    title: str = Form(...),
    resource_type: ResourceType = Form(...),
    session: ResourceSession = Form(ResourceSession.not_applicable),
    composition_year: int | None = Form(None),
    academic_year_id: int | None = Form(None),
    description: str | None = Form(None),
    file: UploadFile = File(...),
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """
    Soumet une nouvelle ressource (épreuve, corrigé, cours, TD, TP…).
    Accessible aux étudiants et contributeurs.
    La ressource est créée avec le statut 'pending' en attente de validation.
    """
    from app.schemas.resource import ResourceCreate

    data = ResourceCreate(
        course_id=course_id,
        title=title,
        resource_type=resource_type,
        session=session,
        composition_year=composition_year,
        academic_year_id=academic_year_id,
        description=description,
    )
    resource = await create_resource(data, file, current_user, db)
    return resource


# ── Routes modification & suppression ──────────────────────────────────────────

@router.patch("/{resource_id}", response_model=ResourceRead)
async def update_resource_endpoint(
    resource_id: int,
    data: ResourceAdminUpdate,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """
    Met à jour une ressource :
    - L'admin peut tout modifier (statut, raison de rejet, métadonnées).
    - Le contributeur peut modifier les métadonnées (titre, description...) de ses propres soumissions.
    """
    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Ressource introuvable.")

    is_admin = current_user.role == UserRole.admin
    is_owner = resource.contributor_id == current_user.id

    if not is_admin and not is_owner:
        raise HTTPException(status_code=403, detail="Vous n'êtes pas autorisé à modifier cette ressource.")

    fields = data.model_dump(exclude_none=True)
    if not is_admin:
        # Seul l'admin peut changer le statut et la raison de rejet
        fields.pop("status", None)
        fields.pop("rejection_reason", None)

    for field, value in fields.items():
        setattr(resource, field, value)

    await db.flush()
    return await get_resource_detail(resource.id, db)


@router.delete("/{resource_id}", status_code=204)
async def delete_resource_endpoint(
    resource_id: int,
    current_user: User = Depends(get_student),
    db: AsyncSession = Depends(get_db),
):
    """
    Supprime une ressource :
    - L'admin peut supprimer n'importe quelle ressource.
    - Le contributeur peut supprimer sa propre ressource tant qu'elle est en attente.
    """
    result = await db.execute(select(Resource).where(Resource.id == resource_id))
    resource = result.scalar_one_or_none()
    if not resource:
        raise HTTPException(status_code=404, detail="Ressource introuvable.")

    is_admin = current_user.role == UserRole.admin
    is_owner = resource.contributor_id == current_user.id and resource.status == ResourceStatus.pending

    if not is_admin and not is_owner:
        raise HTTPException(status_code=403, detail="Vous n'êtes pas autorisé à supprimer cette ressource.")

    await delete_resource(resource_id, db)
