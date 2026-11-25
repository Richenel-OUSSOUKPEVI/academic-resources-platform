"""Routes pour les UE (Unités d'Enseignement)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_admin
from app.models.course import Course
from app.models.resource import Resource, ResourceStatus
from app.schemas.course import CourseCreate, CourseRead, CourseUpdate, CourseWithStats

router = APIRouter(prefix="/courses", tags=["UE"])


@router.get("/", response_model=list[CourseRead])
async def list_courses(
    semester_id: int | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Course)
    if semester_id:
        stmt = stmt.where(Course.semester_id == semester_id)
    stmt = stmt.order_by(Course.code)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/{course_id}", response_model=CourseWithStats)
async def get_course(course_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=404, detail="UE introuvable.")

    # Comptage des ressources
    total = (
        await db.execute(
            select(func.count()).where(Resource.course_id == course_id)
        )
    ).scalar_one()
    approved = (
        await db.execute(
            select(func.count()).where(
                Resource.course_id == course_id,
                Resource.status == ResourceStatus.approved,
            )
        )
    ).scalar_one()

    course_dict = CourseRead.model_validate(course).model_dump()
    return CourseWithStats(**course_dict, resource_count=total, approved_resource_count=approved)


@router.post("/", response_model=CourseRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_course(data: CourseCreate, db: AsyncSession = Depends(get_db)):
    course = Course(**data.model_dump())
    db.add(course)
    await db.flush()
    return course


@router.patch("/{course_id}", response_model=CourseRead, dependencies=[Depends(get_admin)])
async def update_course(
    course_id: int,
    data: CourseUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=404, detail="UE introuvable.")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(course, field, value)
    await db.flush()
    return course


@router.delete("/{course_id}", status_code=204, dependencies=[Depends(get_admin)])
async def delete_course(course_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=404, detail="UE introuvable.")
    await db.delete(course)
