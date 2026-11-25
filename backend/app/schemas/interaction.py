"""Schémas pour interactions : téléchargements, favoris, signalements, notes."""
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.interaction import ReportReason, ReportStatus


class DownloadRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    resource_id: int
    downloaded_at: datetime


class FavoriteToggle(BaseModel):
    resource_id: int


class FavoriteRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    resource_id: int
    created_at: datetime


class ReportCreate(BaseModel):
    resource_id: int
    reason: ReportReason
    detail: str | None = Field(None, max_length=1000)


class ReportRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    resource_id: int
    reason: ReportReason
    detail: str | None
    status: ReportStatus
    admin_note: str | None
    created_at: datetime


class RatingCreate(BaseModel):
    resource_id: int
    score: int = Field(..., ge=1, le=5)
    comment: str | None = Field(None, max_length=500)


class RatingRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    resource_id: int
    score: int
    comment: str | None
    created_at: datetime
