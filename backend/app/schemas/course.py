"""Schémas pour les UE (Unités d'Enseignement)."""
from datetime import datetime
from pydantic import BaseModel, Field


class CourseCreate(BaseModel):
    semester_id: int
    name: str = Field(..., min_length=2, max_length=255)
    code: str = Field(..., min_length=1, max_length=30)
    credits: int | None = Field(None, ge=1, le=30)
    coefficient: float | None = Field(None, ge=0.5, le=10.0)
    description: str | None = None
    teacher_name: str | None = None


class CourseRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    semester_id: int
    name: str
    code: str
    credits: int | None
    coefficient: float | None
    description: str | None
    teacher_name: str | None
    created_at: datetime
    updated_at: datetime


class CourseUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=255)
    code: str | None = Field(None, max_length=30)
    credits: int | None = None
    coefficient: float | None = None
    description: str | None = None
    teacher_name: str | None = None


class CourseWithStats(CourseRead):
    """UE enrichie du nombre de ressources disponibles."""
    resource_count: int = 0
    approved_resource_count: int = 0
