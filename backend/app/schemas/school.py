"""Schémas pour établissement, département et filière."""
from datetime import datetime
from pydantic import BaseModel, Field


class SchoolCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    acronym: str = Field(..., max_length=20)
    description: str | None = None


class SchoolRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    name: str
    acronym: str
    description: str | None
    logo_url: str | None
    created_at: datetime


class DepartmentCreate(BaseModel):
    school_id: int
    name: str = Field(..., min_length=2, max_length=255)
    code: str = Field(..., max_length=20)
    description: str | None = None


class DepartmentRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    school_id: int
    name: str
    code: str
    description: str | None
    created_at: datetime


class ProgramCreate(BaseModel):
    department_id: int
    name: str = Field(..., min_length=2, max_length=255)
    code: str = Field(..., max_length=20)
    level_count: int = Field(3, ge=1, le=10)
    description: str | None = None


class ProgramRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    department_id: int
    name: str
    code: str
    level_count: int
    description: str | None
    created_at: datetime
