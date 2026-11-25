"""
Modèle utilisateur.
Rôles : visitor | student | contributor | admin
"""
import enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class UserRole(str, enum.Enum):
    visitor = "visitor"
    student = "student"
    contributor = "contributor"
    admin = "admin"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole), default=UserRole.student, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    avatar_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    bio: Mapped[str | None] = mapped_column(String(500), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relations
    resources: Mapped[list["Resource"]] = relationship(back_populates="contributor")  # type: ignore[name-defined]  # noqa: F821
    downloads: Mapped[list["Download"]] = relationship(back_populates="user")  # type: ignore[name-defined]  # noqa: F821
    favorites: Mapped[list["Favorite"]] = relationship(back_populates="user")  # type: ignore[name-defined]  # noqa: F821
    reports: Mapped[list["Report"]] = relationship(back_populates="user")  # type: ignore[name-defined]  # noqa: F821
    ratings: Mapped[list["Rating"]] = relationship(back_populates="user")  # type: ignore[name-defined]  # noqa: F821
    notifications: Mapped[list["Notification"]] = relationship(back_populates="user")  # type: ignore[name-defined]  # noqa: F821

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email} role={self.role}>"
