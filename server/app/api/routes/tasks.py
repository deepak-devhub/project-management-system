import logging
from typing import Optional
from math import ceil
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.services.task_service import TaskService
from app.services.project_service import ProjectService
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, DeveloperDashboardStats
from app.models.user import User
from app.utils.exceptions import ForbiddenException

logger = logging.getLogger(__name__)


class PaginatedTaskResponse(BaseModel):
    items: list[TaskResponse]
    total: int
    page: int
    limit: int
    total_pages: int


class DeleteResponse(BaseModel):
    message: str
    id: int

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/tasks", tags=["tasks"])


def check_project_access(project_id: int, current_user: User, db: Session):
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if current_user.role.value != "admin" and project.created_by != current_user.id:
        raise ForbiddenException("You do not have permission to access this project")
    return project


@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_task(
    task: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskResponse:
    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can create tasks")
    check_project_access(task.project_id, current_user, db)
    task_service = TaskService(db)
    return task_service.create_task(task)


@router.get(
    "",
    response_model=PaginatedTaskResponse,
    status_code=status.HTTP_200_OK,
)
def get_tasks(
    skip: int = 0,
    limit: int = 10,
    search: Optional[str] = None,
    project_id: Optional[int] = None,
    assigned_to: Optional[int] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PaginatedTaskResponse:
    task_service = TaskService(db)

    if current_user.role.value == "admin":
        total = task_service.count_all_tasks(search, project_id, assigned_to, status)
        items = task_service.get_all_tasks(skip, limit, search, project_id, assigned_to, status)
    else:
        total = task_service.count_user_tasks(current_user.id, search, project_id, status)
        items = task_service.get_user_tasks(current_user.id, skip, limit, search, project_id, status)

    total_pages = ceil(total / limit) if total > 0 else 0
    page = (skip // limit) + 1 if limit > 0 else 1

    return PaginatedTaskResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get(
    "/dashboard/stats",
    response_model=DeveloperDashboardStats,
    status_code=status.HTTP_200_OK,
)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DeveloperDashboardStats:
    task_service = TaskService(db)
    project_service = ProjectService(db)

    if current_user.role.value == "developer":
        return task_service.get_developer_dashboard_stats(current_user.id, project_service)
    else:
        from app.schemas.task import DeveloperDashboardStats
        from app.models.user import User as UserModel

        total_employees = db.query(UserModel).count()

        return DeveloperDashboardStats(
            my_projects_count=project_service.count_all(),
            my_tasks_count=task_service.count_all_tasks(),
            pending_tasks_count=len([t for t in task_service.get_all_tasks(skip=0, limit=9999) if t.status in ["todo", "in_progress"]]),
            completed_tasks_count=len([t for t in task_service.get_all_tasks(skip=0, limit=9999) if t.status == "done"]),
            total_employees_count=total_employees,
        )


@router.get(
    "/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    responses={404: {"detail": "Task not found"}, 403: {"detail": "Not authorized"}},
)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskResponse:
    task_service = TaskService(db)
    task = task_service.get_task(task_id)

    if current_user.role.value != "admin":
        if task.assigned_to != current_user.id:
            check_project_access(task.project_id, current_user, db)

    return task


@router.put(
    "/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
)
def update_task(
    task_id: int,
    task_update: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskResponse:
    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can update tasks. Developers use the status endpoint.")

    task_service = TaskService(db)
    task = task_service.get_task(task_id)
    check_project_access(task.project_id, current_user, db)

    if task_update.assigned_to_id is not None and task.assigned_to == task_update.assigned_to_id:
        raise ForbiddenException(f"Developer (ID: {task_update.assigned_to_id}) is already assigned to this task")

    return task_service.update_task(task_id, task_update)


@router.put(
    "/{task_id}/status",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
)
def update_task_status(
    task_id: int,
    task_update: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskResponse:
    if current_user.role.value != "developer":
        raise ForbiddenException("Only developers can update task status")

    task_service = TaskService(db)
    task = task_service.get_task(task_id)

    if task.assigned_to != current_user.id:
        raise ForbiddenException("You can only update tasks assigned to you")

    updated_fields = task_update.model_fields_set
    if updated_fields and updated_fields != {"status"}:
        raise ForbiddenException("You can only update the status field")

    return task_service.update_task(task_id, task_update)


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can delete tasks")
    task_service = TaskService(db)
    task = task_service.get_task(task_id)
    check_project_access(task.project_id, current_user, db)
    task_service.delete_task(task_id)
