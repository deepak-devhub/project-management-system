import logging
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.services.user_service import UserService
from app.core.security import create_access_token, create_refresh_token, verify_refresh_token
from app.schemas.auth import Token
from app.schemas.user import UserCreate
from app.utils.exceptions import UnauthorizedException
from app.core.config import settings
from app.repositories.token_repo import RefreshTokenRepository

logger = logging.getLogger(__name__)


class AuthService:
    def __init__(self, db: Session):
        self.user_service = UserService(db)
        self.token_repo = RefreshTokenRepository(db)
        self.db = db

    def login(self, email: str, password: str) -> Token:
        user = self.user_service.authenticate_user(email, password)
        if not user:
            raise UnauthorizedException("Invalid email or password")

        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(user.id)}, expires_delta=access_token_expires
        )

        refresh_token = create_refresh_token(data={"sub": str(user.id)})

        expires_at = datetime.now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        self.token_repo.create(user.id, refresh_token, expires_at)

        logger.info(f"User logged in: {user.id}")
        return Token(access_token=access_token, refresh_token=refresh_token, token_type="bearer")

    def register(
        self, email: str, password: str, name: str = None
    ) -> Token:
        user_create = UserCreate(
            email=email, password=password, name=name or email.split("@")[0]
        )
        user = self.user_service.create_user(user_create)
        access_token = create_access_token(data={"sub": str(user.id)})
        refresh_token = create_refresh_token(data={"sub": str(user.id)})

        expires_at = datetime.now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        self.token_repo.create(user.id, refresh_token, expires_at)

        logger.info(f"New user registered: {user.id}")
        return Token(access_token=access_token, refresh_token=refresh_token, token_type="bearer")

    def refresh_access_token(self, refresh_token: str) -> Token:
        payload = verify_refresh_token(refresh_token)
        if not payload:
            logger.warning("Refresh token signature verification failed")
            raise UnauthorizedException("Invalid or expired refresh token")

        user_id = payload.get("sub")
        if not user_id:
            logger.warning("Refresh token missing user ID in payload")
            raise UnauthorizedException("Invalid refresh token")

        db_token = self.token_repo.get_by_token(refresh_token)
        if not db_token:
            logger.warning(f"Refresh token not found in database for user: {user_id}")
            raise UnauthorizedException("Invalid or revoked refresh token")

        if not db_token.is_valid():
            logger.warning(f"Refresh token invalid/expired for user: {user_id}. is_revoked={db_token.is_revoked}, expires_at={db_token.expires_at}")
            raise UnauthorizedException("Invalid or revoked refresh token")

        access_token = create_access_token(data={"sub": str(user_id)})

        old_token_id = db_token.id
        self.token_repo.revoke(refresh_token)
        logger.info(f"Old refresh token revoked for user: {user_id}")

        new_refresh_token = create_refresh_token(data={"sub": str(user_id)})
        expires_at = datetime.now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        self.token_repo.create(user_id, new_refresh_token, expires_at)
        logger.info(f"New refresh token issued for user: {user_id} (rotation)")

        return Token(access_token=access_token, refresh_token=new_refresh_token, token_type="bearer")

    def logout(self, refresh_token: str) -> bool:
        result = self.token_repo.revoke(refresh_token)
        if result:
            logger.info("User logged out - refresh token revoked")
        else:
            logger.warning("Logout attempt with invalid/already revoked token")
        return result
