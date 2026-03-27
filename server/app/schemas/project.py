from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, List


class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150, description="Project name (1-150 characters)")
    description: Optional[str] = Field(None, max_length=1000, description="Project description (max 1000 characters)")

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not v or len(v.strip()) == 0:
            raise ValueError("Project name cannot be empty or whitespace only")
        return v.strip()

    @field_validator("description")
    @classmethod
    def validate_description(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v) > 1000:
            raise ValueError("Description must be 1000 characters or less")
        return v


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = Field(None, max_length=1000)


class ProjectResponse(ProjectBase):
    id: int
    created_by: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ProjectWithTasks(ProjectResponse):
    tasks: List = []
