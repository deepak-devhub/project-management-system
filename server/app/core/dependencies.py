import logging
from fastapi import Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.core.security import verify_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.user_repo import UserRepository
from app.utils.exceptions import UnauthorizedException
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    token = credentials.credentials
    payload = verify_token(token)

    if not payload:
        logger.warning("Invalid authentication token")
        raise UnauthorizedException("Invalid authentication credentials")

    user_id: int = payload.get("sub")
    if user_id is None:
        logger.warning("Token missing user ID")
        raise UnauthorizedException("Invalid token")

    user_repo = UserRepository(db)
    user = user_repo.get_by_id(user_id)

    if not user:
        logger.warning(f"User not found for ID: {user_id}")
        raise UnauthorizedException("User not found")

    return user
