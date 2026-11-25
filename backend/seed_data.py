"""
Script de données initiales.
Crée un compte administrateur, un établissement de démonstration
et une structure pédagogique complète.

Usage : python seed_data.py
"""
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import get_settings
from app.models.academic import AcademicLevel, AcademicYear, Semester
from app.models.course import Course
from app.models.school import Department, Program, School
from app.models.user import User, UserRole
from app.utils.security import hash_password

settings = get_settings()
engine = create_async_engine(settings.database_url, echo=False)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def seed():
    async with SessionLocal() as db:
        # ── Administrateur ────────────────────────────────────────────────────
        admin = User(
            email="admin@epreuve.local",
            full_name="Administrateur Plateforme",
            password_hash=hash_password("Admin@12345"),
            role=UserRole.admin,
            is_active=True,
            is_verified=True,
        )
        db.add(admin)

        # ── Établissement ──────────────────────────────────────────────────────
        school = School(
            name="Institut Universitaire de Technologie",
            acronym="IUT",
            description="Institut universitaire de démonstration.",
        )
        db.add(school)
        await db.flush()

        # ── Département ────────────────────────────────────────────────────────
        dept = Department(
            school_id=school.id,
            name="Département Informatique",
            code="INFO",
        )
        db.add(dept)
        await db.flush()

        # ── Filière ────────────────────────────────────────────────────────────
        program = Program(
            department_id=dept.id,
            name="Licence Informatique",
            code="LINF",
            level_count=3,
        )
        db.add(program)
        await db.flush()

        # ── Niveaux et semestres ───────────────────────────────────────────────
        for level_idx, level_data in enumerate(
            [("Licence 1", "L1"), ("Licence 2", "L2"), ("Licence 3", "L3")],
            start=1,
        ):
            level = AcademicLevel(
                program_id=program.id,
                name=level_data[0],
                code=level_data[1],
                order_index=level_idx,
            )
            db.add(level)
            await db.flush()

            for sem_idx in range(1, 3):
                global_sem = (level_idx - 1) * 2 + sem_idx
                semester = Semester(
                    academic_level_id=level.id,
                    name=f"Semestre {global_sem}",
                    code=f"S{global_sem}",
                    order_index=sem_idx,
                )
                db.add(semester)
                await db.flush()

                # UE de démonstration pour S1 uniquement
                if level_idx == 1 and sem_idx == 1:
                    for ue_data in [
                        ("Algorithmique et Programmation", "INF101", 6),
                        ("Mathématiques Discrètes", "MAT101", 4),
                        ("Architecture des Ordinateurs", "INF102", 4),
                        ("Introduction aux Systèmes", "INF103", 3),
                    ]:
                        course = Course(
                            semester_id=semester.id,
                            name=ue_data[0],
                            code=ue_data[1],
                            credits=ue_data[2],
                        )
                        db.add(course)

        # ── Années académiques ─────────────────────────────────────────────────
        for year_start in range(2020, 2025):
            ay = AcademicYear(
                label=f"{year_start}-{year_start + 1}",
                start_year=year_start,
                end_year=year_start + 1,
                is_current=(year_start == 2024),
            )
            db.add(ay)

        await db.commit()
        print("✅ Données initiales créées avec succès.")
        print("   Admin : admin@epreuve.local / Admin@12345")


if __name__ == "__main__":
    asyncio.run(seed())
