import logging
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.services.auth_service import AuthService
from app.schemas.auth import Token
from app.utils.exceptions import AppException

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class RefreshTokenRequest(BaseModel):
    refresh_token: str


@router.post(
    "/login",
    response_model=Token,
    status_code=status.HTTP_200_OK,
    responses={401: {"detail": "Invalid credentials"}},
)
def login(request: LoginRequest, db: Session = Depends(get_db)) -> Token:
    auth_service = AuthService(db)
    token = auth_service.login(request.email, request.password)
    logger.info(f"User logged in: {request.email}")
    return token




@router.post(
    "/refresh",
    response_model=Token,
    status_code=status.HTTP_200_OK,
    responses={401: {"detail": "Invalid or expired refresh token"}},
)
def refresh_token(request: RefreshTokenRequest, db: Session = Depends(get_db)) -> Token:
    auth_service = AuthService(db)
    token = auth_service.refresh_access_token(request.refresh_token)
    return token


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    responses={401: {"detail": "Invalid refresh token"}},
)
def logout(request: RefreshTokenRequest, db: Session = Depends(get_db)):
    auth_service = AuthService(db)
    auth_service.logout(request.refresh_token)
    logger.info("User logged out")
    return {"message": "Logged out successfully"}
