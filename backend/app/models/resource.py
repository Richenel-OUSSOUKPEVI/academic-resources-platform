"""
Modèles : ressource pédagogique et catégorie de ressource.
"""
import enum
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ResourceType(str, enum.Enum):
    exam = "exam"               # Épreuve d'examen
    correction = "correction"   # Corrigé type
    course = "course"           # Support de cours
    td = "td"                   # Travaux dirigés
    tp = "tp"                   # Travaux pratiques
    revision = "revision"       # Fiche de révision
    other = "other"             # Autre


class ResourceSession(str, enum.Enum):
    normal = "normal"
    retake = "retake"           # Session de rattrapage
    not_applicable = "n/a"


class ResourceStatus(str, enum.Enum):
    pending = "pending"         # En attente de validation
    approved = "approved"       # Validé et publié
    rejected = "rejected"       # Rejeté par l'admin


class ResourceCategory(Base):
    """
    Catégorie libre pouvant être associée à une ressource.
    Permet d'ajouter des tags/thèmes sans modifier l'énumération principale.
    """

    __tablename__ = "resource_categories"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    color: Mapped[str | None] = mapped_column(String(7), nullable=True)  # ex: "#3B82F6"

    resources: Mapped[list["Resource"]] = relationship(back_populates="category")


class Resource(Base):
    """
    Document pédagogique (épreuve, corrigé, cours, TD, TP…).
    Associé obligatoirement à une UE (course) et éventuellement
    à une année académique.
    """

    __tablename__ = "resources"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    # ── Clés étrangères ───────────────────────────────────────────────────────
    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id", ondelete="CASCADE"), nullable=False, index=True
    )
    academic_year_id: Mapped[int | None] = mapped_column(
        ForeignKey("academic_years.id", ondelete="SET NULL"), nullable=True, index=True
    )
    contributor_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    category_id: Mapped[int | None] = mapped_column(
        ForeignKey("resource_categories.id", ondelete="SET NULL"), nullable=True
    )

    # ── Métadonnées ───────────────────────────────────────────────────────────
    title: Mapped[str] = mapped_column(String(512), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(512), nullable=False, unique=True, index=True)
    resource_type: Mapped[ResourceType] = mapped_column(
        Enum(ResourceType), nullable=False, index=True
    )
    session: Mapped[ResourceSession] = mapped_column(
        Enum(ResourceSession), default=ResourceSession.not_applicable, nullable=False
    )
    composition_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Fichier ───────────────────────────────────────────────────────────────
    file_path: Mapped[str] = mapped_column(String(1024), nullable=False)  # clé MinIO
    file_size: Mapped[int | None] = mapped_column(BigInteger, nullable=True)   # octets
    mime_type: Mapped[str] = mapped_column(String(100), default="application/pdf")
    original_filename: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # ── Statut ────────────────────────────────────────────────────────────────
    status: Mapped[ResourceStatus] = mapped_column(
        Enum(ResourceStatus), default=ResourceStatus.pending, nullable=False, index=True
    )
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Compteurs ─────────────────────────────────────────────────────────────
    view_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    download_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # ── Dates ─────────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relations ─────────────────────────────────────────────────────────────
    course: Mapped["Course"] = relationship(back_populates="resources")  # type: ignore[name-defined]  # noqa: F821
    academic_year: Mapped["AcademicYear | None"] = relationship(back_populates="resources")  # type: ignore[name-defined]  # noqa: F821
    contributor: Mapped["User | None"] = relationship(back_populates="resources")  # type: ignore[name-defined]  # noqa: F821
    category: Mapped["ResourceCategory | None"] = relationship(back_populates="resources")
    downloads: Mapped[list["Download"]] = relationship(back_populates="resource", cascade="all, delete-orphan")  # type: ignore[name-defined]  # noqa: F821
    favorites: Mapped[list["Favorite"]] = relationship(back_populates="resource", cascade="all, delete-orphan")  # type: ignore[name-defined]  # noqa: F821
    reports: Mapped[list["Report"]] = relationship(back_populates="resource", cascade="all, delete-orphan")  # type: ignore[name-defined]  # noqa: F821
    ratings: Mapped[list["Rating"]] = relationship(back_populates="resource", cascade="all, delete-orphan")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<Resource id={self.id} type={self.resource_type} status={self.status}>"
