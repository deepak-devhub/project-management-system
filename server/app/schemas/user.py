import re
from pydantic import BaseModel, EmailStr, Field, field_validator
from datetime import datetime
from typing import Optional, List


class UserBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120, description="User name (1-120 characters)")
    email: EmailStr
    role: Optional[str] = Field("developer", description="Role: admin or developer")


class UserCreate(UserBase):
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description="Password (8-128 chars): must contain uppercase letter, digit, and special character"
    )

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        errors = []

        if not v or len(v.strip()) == 0:
            errors.append("Password cannot be empty or whitespace only")
        if len(v) < 8:
            errors.append("Password must be at least 8 characters long")
        if not any(c.isupper() for c in v):
            errors.append("Password must contain at least one uppercase letter (A-Z)")
        if not any(c.isdigit() for c in v):
            errors.append("Password must contain at least one digit (0-9)")
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};:\'",.<>?/\\|`~]', v):
            errors.append("Password must contain at least one special character (!@#$%^&*()_+-=[]{};\':\",./<>?\\|`~)")

        if errors:
            raise ValueError("; ".join(errors))
        return v

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not v or len(v.strip()) == 0:
            raise ValueError("Name cannot be empty or whitespace only")
        return v.strip()

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        if not v or len(v.strip()) == 0:
            raise ValueError("Email cannot be empty")
        return v


class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    email: Optional[EmailStr] = None


class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class UserInDB(UserResponse):
    hashed_password: str


class PaginatedUserResponse(BaseModel):
    items: List[UserResponse]
    total: int
    page: int
    limit: int
    total_pages: int
