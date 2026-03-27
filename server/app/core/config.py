from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator
from functools import lru_cache
import os


class Settings(BaseSettings):
    PROJECT_NAME: str = "Project Management API"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = Field(default=False, description="Enable debug mode")
    ENVIRONMENT: str = Field(default="development", description="Environment: development, staging, production")
    PORT: int = Field(default=8000, description="Server port")

    # Database Configuration
    DB_NAME: str = Field(..., description="Database name")
    DB_HOST: str = Field(..., description="Database host")
    DB_PORT: int = Field(default=5432, description="Database port")
    DB_USERNAME: str = Field(..., description="Database username")
    DB_PASSWORD: str = Field(..., description="Database password")

    @property
    def DATABASE_URL(self) -> str:
        return f"postgresql://{self.DB_USERNAME}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    # Security Configuration
    SECRET_KEY: str = Field(..., description="Secret key for JWT signing")
    ALGORITHM: str = Field(default="HS256", description="JWT algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=30, description="Token expiration time in minutes")
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7, description="Refresh token expiration time in days")

    # CORS Configuration
    BACKEND_CORS_ORIGINS: List[str] = Field(
        default=["http://localhost:3000", "http://localhost"],
        description="Allowed CORS origins - specify exact domains, no wildcards in production"
    )

    @field_validator("BACKEND_CORS_ORIGINS")
    @classmethod
    def validate_cors_origins(cls, v: List[str]) -> List[str]:
        for origin in v:
            if "localhost" in origin or "127.0.0.1" in origin:
                continue
            if not origin.startswith("https://"):
                raise ValueError(f"CORS origin must use HTTPS in production: {origin}")
        return v

    # Security Configuration
    ENFORCE_HTTPS: bool = Field(default=True, description="Enforce HTTPS in production")
    SECURE_COOKIES: bool = Field(default=True, description="Use secure (HTTPS-only) cookies in production")

    # Logging Configuration
    LOG_LEVEL: str = Field(default="INFO", description="Logging level")

    # Database Pool Configuration
    DB_POOL_SIZE: int = Field(default=5, description="Database connection pool size")
    DB_MAX_OVERFLOW: int = Field(default=10, description="Database max overflow connections")
    DB_POOL_RECYCLE: int = Field(default=3600, description="Database connection recycle time in seconds")

    # Admin User Configuration
    ADMIN_EMAIL: str = Field(default="admin@example.com", description="Admin user email")
    ADMIN_PASSWORD: str = Field(default="Admin@123", description="Admin user password")

    class Config:
        env_file = ".env"
        case_sensitive = False
        extra = "forbid"

    @field_validator("ENVIRONMENT")
    @classmethod
    def validate_environment(cls, v: str) -> str:
        valid_envs = ["development", "staging", "production"]
        if v not in valid_envs:
            raise ValueError(f"ENVIRONMENT must be one of {valid_envs}")
        return v

    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        if not v or len(v) < 32:
            raise ValueError("SECRET_KEY must be at least 32 characters long")
        if v == "your-super-secret-key-change-in-production-immediately":
            raise ValueError("SECRET_KEY must be changed from default value")
        return v

    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
