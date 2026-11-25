"""
Modèles d'interactions utilisateurs : téléchargements, favoris,
signalements et évaluations.
"""
import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Download(Base):
    """Historique des téléchargements par utilisateur."""

    __tablename__ = "downloads"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    resource_id: Mapped[int] = mapped_column(
        ForeignKey("resources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    downloaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="downloads")  # type: ignore[name-defined]  # noqa: F821
    resource: Mapped["Resource"] = relationship(back_populates="downloads")  # type: ignore[name-defined]  # noqa: F821


class Favorite(Base):
    """Ressources mises en favoris par un étudiant."""

    __tablename__ = "favorites"
    __table_args__ = (UniqueConstraint("user_id", "resource_id", name="uq_user_resource_favorite"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    resource_id: Mapped[int] = mapped_column(
        ForeignKey("resources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="favorites")  # type: ignore[name-defined]  # noqa: F821
    resource: Mapped["Resource"] = relationship(back_populates="favorites")  # type: ignore[name-defined]  # noqa: F821


class ReportReason(str, enum.Enum):
    incorrect = "incorrect"           # Contenu incorrect
    unreadable = "unreadable"         # Illisible / mauvaise qualité
    wrong_file = "wrong_file"         # Mauvais fichier
    duplicate = "duplicate"           # Doublon
    other = "other"


class ReportStatus(str, enum.Enum):
    open = "open"
    resolved = "resolved"
    dismissed = "dismissed"


class Report(Base):
    """Signalement d'un document par un étudiant."""

    __tablename__ = "reports"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    resource_id: Mapped[int] = mapped_column(
        ForeignKey("resources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    reason: Mapped[ReportReason] = mapped_column(Enum(ReportReason), nullable=False)
    detail: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[ReportStatus] = mapped_column(
        Enum(ReportStatus), default=ReportStatus.open, nullable=False
    )
    admin_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship(back_populates="reports")  # type: ignore[name-defined]  # noqa: F821
    resource: Mapped["Resource"] = relationship(back_populates="reports")  # type: ignore[name-defined]  # noqa: F821


class Rating(Base):
    """Évaluation d'une ressource par un étudiant (1-5 étoiles)."""

    __tablename__ = "ratings"
    __table_args__ = (UniqueConstraint("user_id", "resource_id", name="uq_user_resource_rating"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    resource_id: Mapped[int] = mapped_column(
        ForeignKey("resources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    score: Mapped[int] = mapped_column(Integer, nullable=False)   # 1 à 5
    comment: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="ratings")  # type: ignore[name-defined]  # noqa: F821
    resource: Mapped["Resource"] = relationship(back_populates="ratings")  # type: ignore[name-defined]  # noqa: F821
