"""
Modèles : niveaux d'étude, semestres et années académiques.
"""
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class AcademicLevel(Base):
    """Niveau d'étude (ex : L1, L2, L3, M1, M2)."""

    __tablename__ = "academic_levels"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    program_id: Mapped[int] = mapped_column(
        ForeignKey("programs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(50), nullable=False)   # ex : "Licence 1"
    code: Mapped[str] = mapped_column(String(10), nullable=False)   # ex : "L1"
    order_index: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    program: Mapped["Program"] = relationship(back_populates="academic_levels")  # type: ignore[name-defined]  # noqa: F821
    semesters: Mapped[list["Semester"]] = relationship(
        back_populates="academic_level", cascade="all, delete-orphan"
    )


class Semester(Base):
    """Semestre rattaché à un niveau d'étude (ex : S1, S2…)."""

    __tablename__ = "semesters"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    academic_level_id: Mapped[int] = mapped_column(
        ForeignKey("academic_levels.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(50), nullable=False)   # ex : "Semestre 1"
    code: Mapped[str] = mapped_column(String(10), nullable=False)   # ex : "S1"
    order_index: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    academic_level: Mapped["AcademicLevel"] = relationship(back_populates="semesters")
    courses: Mapped[list["Course"]] = relationship(  # type: ignore[name-defined]  # noqa: F821
        back_populates="semester", cascade="all, delete-orphan"
    )


class AcademicYear(Base):
    """Année académique (ex : 2023-2024)."""

    __tablename__ = "academic_years"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    label: Mapped[str] = mapped_column(String(20), nullable=False, unique=True)  # "2023-2024"
    start_year: Mapped[int] = mapped_column(Integer, nullable=False)
    end_year: Mapped[int] = mapped_column(Integer, nullable=False)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    resources: Mapped[list["Resource"]] = relationship(back_populates="academic_year")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<AcademicYear {self.label}>"
