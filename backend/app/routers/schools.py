"""
Routes pour la hiérarchie organisationnelle :
Établissement > Département > Filière > Niveau > Semestre
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.dependencies import get_admin
from app.models.academic import AcademicLevel, Semester
from app.models.school import Department, Program, School
from app.schemas.academic import (
    AcademicLevelCreate,
    AcademicLevelRead,
    AcademicYearCreate,
    AcademicYearRead,
    SemesterCreate,
    SemesterRead,
)
from app.schemas.school import (
    DepartmentCreate,
    DepartmentRead,
    ProgramCreate,
    ProgramRead,
    SchoolCreate,
    SchoolRead,
)

router = APIRouter(prefix="/schools", tags=["Structure pédagogique"])


# ── Établissements ────────────────────────────────────────────────────────────

@router.get("/", response_model=list[SchoolRead])
async def list_schools(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(School))
    return result.scalars().all()


@router.post("/", response_model=SchoolRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_school(data: SchoolCreate, db: AsyncSession = Depends(get_db)):
    school = School(**data.model_dump())
    db.add(school)
    await db.flush()
    return school


# ── Départements ──────────────────────────────────────────────────────────────

@router.get("/{school_id}/departments", response_model=list[DepartmentRead])
async def list_departments(school_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Department).where(Department.school_id == school_id)
    )
    return result.scalars().all()


@router.post("/departments", response_model=DepartmentRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_department(data: DepartmentCreate, db: AsyncSession = Depends(get_db)):
    dept = Department(**data.model_dump())
    db.add(dept)
    await db.flush()
    return dept


# ── Filières ──────────────────────────────────────────────────────────────────

@router.get("/departments/{department_id}/programs", response_model=list[ProgramRead])
async def list_programs(department_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Program).where(Program.department_id == department_id)
    )
    return result.scalars().all()


@router.post("/programs", response_model=ProgramRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_program(data: ProgramCreate, db: AsyncSession = Depends(get_db)):
    program = Program(**data.model_dump())
    db.add(program)
    await db.flush()
    return program


# ── Niveaux d'étude ───────────────────────────────────────────────────────────

@router.get("/programs/{program_id}/levels", response_model=list[AcademicLevelRead])
async def list_levels(program_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(AcademicLevel)
        .where(AcademicLevel.program_id == program_id)
        .order_by(AcademicLevel.order_index)
    )
    return result.scalars().all()


@router.post("/levels", response_model=AcademicLevelRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_level(data: AcademicLevelCreate, db: AsyncSession = Depends(get_db)):
    level = AcademicLevel(**data.model_dump())
    db.add(level)
    await db.flush()
    return level


# ── Semestres ─────────────────────────────────────────────────────────────────

@router.get("/levels/{level_id}/semesters", response_model=list[SemesterRead])
async def list_semesters(level_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Semester)
        .where(Semester.academic_level_id == level_id)
        .order_by(Semester.order_index)
    )
    return result.scalars().all()


@router.post("/semesters", response_model=SemesterRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_semester(data: SemesterCreate, db: AsyncSession = Depends(get_db)):
    semester = Semester(**data.model_dump())
    db.add(semester)
    await db.flush()
    return semester
