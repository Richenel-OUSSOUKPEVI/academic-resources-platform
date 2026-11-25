"""Routes de gestion des utilisateurs."""
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_admin, get_current_user
from app.models.user import User, UserRole
from app.schemas.user import UserRead, UserRoleUpdate, UserUpdate

router = APIRouter(prefix="/users", tags=["Utilisateurs"])


@router.get("/me", response_model=UserRead)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    """Retourne le profil de l'utilisateur connecté."""
    return current_user


@router.patch("/me", response_model=UserRead)
async def update_my_profile(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Met à jour le profil de l'utilisateur connecté."""
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(current_user, field, value)
    await db.flush()
    return current_user


# ── Routes admin ──────────────────────────────────────────────────────────────

@router.get("/", response_model=list[UserRead], dependencies=[Depends(get_admin)])
async def list_users(
    skip: int = 0,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
):
    """[Admin] Liste tous les utilisateurs."""
    result = await db.execute(select(User).offset(skip).limit(limit))
    return result.scalars().all()


@router.patch("/{user_id}/role", response_model=UserRead, dependencies=[Depends(get_admin)])
async def update_user_role(
    user_id: int,
    data: UserRoleUpdate,
    db: AsyncSession = Depends(get_db),
):
    """[Admin] Modifie le rôle d'un utilisateur."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    user.role = data.role
    await db.flush()
    return user


@router.patch("/{user_id}/toggle-active", response_model=UserRead, dependencies=[Depends(get_admin)])
async def toggle_user_active(
    user_id: int,
    db: AsyncSession = Depends(get_db),
):
    """[Admin] Active ou désactive un compte utilisateur."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    user.is_active = not user.is_active
    await db.flush()
    return user
