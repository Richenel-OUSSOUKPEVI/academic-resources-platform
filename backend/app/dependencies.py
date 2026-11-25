"""
Dépendances FastAPI injectées dans les routes :
- Session de base de données
- Utilisateur authentifié courant
- Vérifications de rôle
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User, UserRole
from app.utils.security import decode_access_token

bearer_scheme = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    Extrait et valide le JWT depuis l'en-tête Authorization.
    Retourne l'utilisateur authentifié ou lève HTTP 401.
    """
    token = credentials.credentials
    try:
        payload = decode_access_token(token)
        user_id: int = int(payload["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token invalide ou expiré.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Utilisateur introuvable ou désactivé.",
        )
    return user


def require_role(*roles: UserRole):
    """
    Fabrique de dépendances : exige que l'utilisateur ait l'un des rôles spécifiés.

    Usage dans une route :
        @router.get("/admin", dependencies=[Depends(require_role(UserRole.admin))])
    """
    async def _check(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Vous n'avez pas les droits nécessaires pour cette action.",
            )
        return user
    return _check


# Raccourcis pratiques
get_student = require_role(UserRole.student, UserRole.contributor, UserRole.admin)
get_contributor = require_role(UserRole.contributor, UserRole.admin)
get_admin = require_role(UserRole.admin)
