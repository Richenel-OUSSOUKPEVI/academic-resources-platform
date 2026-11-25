"""Schémas pour les ressources pédagogiques."""
from datetime import datetime

from pydantic import BaseModel, Field

from app.models.resource import ResourceSession, ResourceStatus, ResourceType


class ResourceCreate(BaseModel):
    course_id: int
    academic_year_id: int | None = None
    title: str = Field(..., min_length=3, max_length=512)
    resource_type: ResourceType
    session: ResourceSession = ResourceSession.not_applicable
    composition_year: int | None = Field(None, ge=1990, le=2100)
    description: str | None = None
    # file_path est rempli par le service après upload


class ResourceUpdate(BaseModel):
    title: str | None = Field(None, min_length=3, max_length=512)
    resource_type: ResourceType | None = None
    session: ResourceSession | None = None
    composition_year: int | None = None
    description: str | None = None
    academic_year_id: int | None = None


class ResourceAdminUpdate(ResourceUpdate):
    """Champs supplémentaires réservés à l'administrateur."""
    status: ResourceStatus | None = None
    rejection_reason: str | None = None


class ContributorInfo(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    full_name: str
    avatar_url: str | None


class ResourceRead(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    course_id: int
    academic_year_id: int | None
    contributor_id: int | None
    title: str
    slug: str
    resource_type: ResourceType
    session: ResourceSession
    composition_year: int | None
    description: str | None
    file_size: int | None
    mime_type: str
    original_filename: str | None
    status: ResourceStatus
    view_count: int
    download_count: int
    created_at: datetime
    updated_at: datetime

    # Données liées (eager-loaded)
    contributor: ContributorInfo | None = None


class ResourceSummary(BaseModel):
    """Version légère pour les listings et résultats de recherche."""
    model_config = {"from_attributes": True}

    id: int
    title: str
    slug: str
    resource_type: ResourceType
    session: ResourceSession
    composition_year: int | None
    status: ResourceStatus
    view_count: int
    download_count: int
    created_at: datetime
    course_id: int
    academic_year_id: int | None


class ResourceSearchParams(BaseModel):
    """Paramètres de recherche et filtrage des ressources."""
    q: str | None = None                           # Recherche texte libre
    course_id: int | None = None
    semester_id: int | None = None
    academic_level_id: int | None = None
    program_id: int | None = None
    academic_year_id: int | None = None
    resource_type: ResourceType | None = None
    composition_year: int | None = None
    status: ResourceStatus = ResourceStatus.approved  # Par défaut : publiés uniquement
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)


class PaginatedResources(BaseModel):
    total: int
    page: int
    page_size: int
    pages: int
    items: list[ResourceSummary]
