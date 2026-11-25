"""Schémas pour niveaux d'étude, semestres et années académiques."""
from datetime import datetime
from pydantic import BaseModel, Field


class AcademicLevelCreate(BaseModel):
    program_id: int
    name: str = Field(..., max_length=50)
    code: str = Field(..., max_length=10)
    order_index: int = Field(1, ge=1)


class AcademicLevelRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    program_id: int
    name: str
    code: str
    order_index: int
    created_at: datetime


class SemesterCreate(BaseModel):
    academic_level_id: int
    name: str = Field(..., max_length=50)
    code: str = Field(..., max_length=10)
    order_index: int = Field(1, ge=1)


class SemesterRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    academic_level_id: int
    name: str
    code: str
    order_index: int
    created_at: datetime


class AcademicYearCreate(BaseModel):
    label: str = Field(..., pattern=r"^\d{4}-\d{4}$")  # ex : "2023-2024"
    start_year: int
    end_year: int
    is_current: bool = False


class AcademicYearRead(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    label: str
    start_year: int
    end_year: int
    is_current: bool
    created_at: datetime
