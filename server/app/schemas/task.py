from pydantic import BaseModel, Field, field_validator
from datetime import datetime, date
from typing import Optional, Union
from app.models.task import TaskStatus


class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=150, description="Task title (1-150 characters)")
    description: Optional[str] = Field(None, max_length=1000, description="Task description (max 1000 characters)")
    status: TaskStatus = TaskStatus.TODO
    due_date: Optional[Union[datetime, date]] = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        if not v or len(v.strip()) == 0:
            raise ValueError("Title cannot be empty or whitespace only")
        return v.strip()

    @field_validator("description")
    @classmethod
    def validate_description(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v) > 1000:
            raise ValueError("Description must be 1000 characters or less")
        return v


class TaskCreate(TaskBase):
    project_id: int
    assigned_to_id: Optional[int] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = Field(None, max_length=1000)
    status: Optional[TaskStatus] = None
    assigned_to_id: Optional[int] = None
    due_date: Optional[Union[datetime, date]] = None


class ProjectInfo(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class UserInfo(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: str
    project: Optional[ProjectInfo] = None
    assigned_to: Optional[UserInfo] = Field(None, validation_alias="assigned_to_user")
    due_date: Optional[Union[datetime, date]] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DeveloperDashboardStats(BaseModel):
    my_projects_count: int
    my_tasks_count: int
    pending_tasks_count: int
    completed_tasks_count: int
    total_employees_count: int = 0
