"""Routes pour les années académiques."""
from fastapi import APIRouter, Depends
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_admin
from app.models.academic import AcademicYear
from app.schemas.academic import AcademicYearCreate, AcademicYearRead

router = APIRouter(prefix="/academic-years", tags=["Années académiques"])


@router.get("/", response_model=list[AcademicYearRead])
async def list_academic_years(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AcademicYear).order_by(AcademicYear.start_year.desc()))
    return result.scalars().all()


@router.post("/", response_model=AcademicYearRead, status_code=201, dependencies=[Depends(get_admin)])
async def create_academic_year(data: AcademicYearCreate, db: AsyncSession = Depends(get_db)):
    if data.is_current:
        # Une seule année courante à la fois
        await db.execute(
            update(AcademicYear).values(is_current=False)
        )
    year = AcademicYear(**data.model_dump())
    db.add(year)
    await db.flush()
    return year
