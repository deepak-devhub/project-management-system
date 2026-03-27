import logging
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.repositories.user_repo import UserRepository
from app.core.security import get_password_hash, verify_password
from app.schemas.user import UserCreate, UserUpdate
from app.utils.exceptions import ConflictException, NotFoundException, DatabaseException

logger = logging.getLogger(__name__)


class UserService:
    def __init__(self, db: Session):
        self.user_repo = UserRepository(db)

    def create_user(self, user: UserCreate):
        if self.user_repo.get_by_email(user.email):
            logger.warning(f"Attempt to register with existing email: {user.email}")
            raise ConflictException(f"Email '{user.email}' already registered")

        try:
            hashed_password = get_password_hash(user.password)
            created_user = self.user_repo.create(
                name=user.name,
                email=user.email,
                hashed_password=hashed_password,
                role=user.role or "developer",
            )
            logger.info(f"New user created: {created_user.id}")
            return created_user
        except IntegrityError as e:
            logger.error(f"Database integrity error creating user: {e}")
            raise ConflictException("Email already exists or invalid data provided")
        except Exception as e:
            logger.error(f"Unexpected error creating user: {e}")
            raise DatabaseException("Failed to create user")

    def authenticate_user(self, email: str, password: str):
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            logger.warning(f"Failed authentication attempt for email: {email}")
            return None
        logger.info(f"User authenticated: {user.id}")
        return user

    def get_user(self, user_id: int):
        user = self.user_repo.get_by_id(user_id)
        if not user:
            raise NotFoundException(f"User with id {user_id} not found")
        return user

    def update_user(self, user_id: int, user_update: UserUpdate):
        user = self.get_user(user_id)

        if user_update.email and user_update.email != user.email:
            if self.user_repo.get_by_email(user_update.email):
                raise ConflictException(f"Email '{user_update.email}' already in use")

        try:
            updated_user = self.user_repo.update(user_id, **user_update.model_dump(exclude_unset=True))
            logger.info(f"User updated: {user_id}")
            return updated_user
        except IntegrityError as e:
            logger.error(f"Database integrity error updating user: {e}")
            raise ConflictException("Email already in use or invalid data provided")
        except Exception as e:
            logger.error(f"Unexpected error updating user: {e}")
            raise DatabaseException("Failed to update user")

    def delete_user(self, user_id: int) -> bool:
        user = self.get_user(user_id)
        result = self.user_repo.delete(user_id)
        if result:
            logger.info(f"User deleted: {user_id}")
        return result

    def get_users(self, skip: int = 0, limit: int = 10):
        return self.user_repo.get_all(skip, limit)

    def get_developers(self, skip: int = 0, limit: int = 10, search: str = None):
        return self.user_repo.get_developers(skip, limit, search)

    def count_developers(self, search: str = None) -> int:
        return self.user_repo.count_developers(search)
