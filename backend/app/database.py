"""
Configuration de la connexion à PostgreSQL via SQLAlchemy asyncio.
"""
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.config import get_settings

settings = get_settings()

# Configuration du moteur selon le type de base (PostgreSQL ou SQLite)
engine_kwargs: dict = {
    "echo": settings.debug,
}

if "sqlite" in settings.database_url:
    from sqlalchemy.pool import NullPool
    engine_kwargs["poolclass"] = NullPool
else:
    engine_kwargs.update({
        "pool_size": 10,
        "max_overflow": 20,
        "pool_pre_ping": True,
    })

# Moteur asynchrone
engine = create_async_engine(
    settings.database_url,
    **engine_kwargs,
)

# Fabrique de sessions asynchrones
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


class Base(DeclarativeBase):
    """Classe de base pour tous les modèles SQLAlchemy."""
    pass


async def get_db() -> AsyncSession:
    """
    Dépendance FastAPI : fournit une session de base de données
    et garantit sa fermeture après chaque requête.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
