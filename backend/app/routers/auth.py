"""Routes d'authentification."""
from fastapi import APIRouter, Body, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.user import Token, UserCreate, UserLogin, UserRead
from app.services.auth_service import authenticate_user, refresh_access_token, register_user

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post("/register", response_model=UserRead, status_code=201)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Crée un nouveau compte étudiant."""
    user = await register_user(data, db)
    return user


@router.post("/login", response_model=Token)
async def login(data: UserLogin, db: AsyncSession = Depends(get_db)):
    """Authentifie un utilisateur et retourne une paire de tokens JWT."""
    return await authenticate_user(data, db)


@router.post("/refresh", response_model=Token)
async def refresh(
    refresh_token: str = Body(..., embed=True),
    db: AsyncSession = Depends(get_db),
):
    """Émet de nouveaux tokens à partir d'un refresh token valide."""
    return await refresh_access_token(refresh_token, db)
