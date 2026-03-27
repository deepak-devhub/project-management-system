import logging
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.services.user_service import UserService
from app.schemas.user import UserResponse, UserUpdate, UserCreate, PaginatedUserResponse
from pydantic import BaseModel
from app.models.user import User
from typing import Optional
from math import ceil

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/users", tags=["users"])


class DeleteResponse(BaseModel):
    message: str
    id: int


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def get_current_user_info(current_user: User = Depends(get_current_user)) -> UserResponse:
    return current_user


@router.put(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    user_service = UserService(db)
    return user_service.update_user(current_user.id, user_update)


@router.put(
    "/{user_id}",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def update_user(
    user_id: int,
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    if current_user.role.value != "admin":
        from app.utils.exceptions import ForbiddenException
        raise ForbiddenException("Only admins can update users")

    user_service = UserService(db)
    return user_service.update_user(user_id, user_update)


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    responses={404: {"detail": "User not found"}},
)
def get_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    from app.utils.exceptions import ForbiddenException

    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can view user details")

    user_service = UserService(db)
    return user_service.get_user(user_id)


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role.value != "admin":
        from app.utils.exceptions import ForbiddenException
        raise ForbiddenException("Only admins can delete users")

    user_service = UserService(db)
    user_service.delete_user(user_id)


@router.get(
    "",
    response_model=PaginatedUserResponse,
    status_code=status.HTTP_200_OK,
)
def get_users(
    skip: int = 0,
    limit: int = 10,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PaginatedUserResponse:
    from app.utils.exceptions import ForbiddenException

    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can view the users list")

    user_service = UserService(db)

    total = user_service.count_developers(search)

    items = user_service.get_developers(skip, limit, search)

    total_pages = ceil(total / limit) if total > 0 else 0
    page = (skip // limit) + 1 if limit > 0 else 1

    return PaginatedUserResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    user_create: UserCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    if current_user.role.value != "admin":
        from app.utils.exceptions import ForbiddenException
        raise ForbiddenException("Only admins can create users")

    user_service = UserService(db)
    return user_service.create_user(user_create)
