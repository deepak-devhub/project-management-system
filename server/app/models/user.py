from sqlalchemy import Column, Integer, String, Enum as SQLEnum
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum
from app.db.base import Base, TimestampMixin


class UserRole(str, PyEnum):
    ADMIN = "admin"
    DEVELOPER = "developer"


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.DEVELOPER, nullable=False)

    hashed_password = Column(String(255), nullable=False)

    projects = relationship("Project", back_populates="created_by_user", cascade="all, delete-orphan")
    assigned_tasks = relationship("Task", back_populates="assigned_to_user")
    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<User(id={self.id}, name='{self.name}', email='{self.email}', role={self.role})>"
