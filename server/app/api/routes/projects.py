import logging
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import Optional
from math import ceil

from app.api.deps import get_db, get_current_user
from app.services.project_service import ProjectService
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from app.models.user import User
from app.utils.exceptions import ForbiddenException
from pydantic import BaseModel

logger = logging.getLogger(__name__)


class PaginatedProjectResponse(BaseModel):
    items: list[ProjectResponse]
    total: int
    page: int
    limit: int
    total_pages: int


class DeleteResponse(BaseModel):
    message: str
    id: int

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/projects", tags=["projects"])


def check_project_access(project_id: int, current_user: User, db: Session):

    project_service = ProjectService(db)
    project = project_service.get_project(project_id)

    if current_user.role.value != "admin":
        from app.services.task_service import TaskService
        task_service = TaskService(db)
        user_tasks = task_service.get_user_tasks(current_user.id, skip=0, limit=9999)
        project_ids = [t.project_id for t in user_tasks]
        if project_id not in project_ids:
            raise ForbiddenException("You don't have access to this project")

    return project


@router.post(
    "",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project(
    project: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectResponse:
    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can create projects")

    project_service = ProjectService(db)
    return project_service.create_project(project, current_user.id)


@router.get(
    "",
    response_model=PaginatedProjectResponse,
    status_code=status.HTTP_200_OK,
)
def get_projects(
    skip: int = 0,
    limit: int = 10,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PaginatedProjectResponse:

    project_service = ProjectService(db)

    if current_user.role.value == "admin":
        total = project_service.count_all(search)
        items = project_service.get_all(skip, limit, search)
    else:
        total = project_service.count_user_projects(current_user.id, current_user.role.value, search)
        items = project_service.get_user_projects(current_user.id, current_user.role.value, skip, limit, search)

    total_pages = ceil(total / limit) if total > 0 else 0
    page = (skip // limit) + 1 if limit > 0 else 1

    return PaginatedProjectResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get(
    "/my/projects",
    response_model=PaginatedProjectResponse,
    status_code=status.HTTP_200_OK,
)
def get_my_projects(
    skip: int = 0,
    limit: int = 10,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PaginatedProjectResponse:

    project_service = ProjectService(db)

    total = project_service.count_user_projects(current_user.id, current_user.role.value, search)
    items = project_service.get_user_projects(current_user.id, current_user.role.value, skip, limit, search)

    total_pages = ceil(total / limit) if total > 0 else 0
    page = (skip // limit) + 1 if limit > 0 else 1

    return PaginatedProjectResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get(
    "/my/projects-with-tasks",
    response_model=list,
    status_code=status.HTTP_200_OK,
)
def get_my_projects_with_tasks(
    skip: int = 0,
    limit: int = 10,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    if current_user.role.value != "developer":
        raise ForbiddenException("Only developers can use this endpoint")

    project_service = ProjectService(db)
    projects_with_tasks = project_service.get_developer_projects_with_tasks(
        current_user.id, skip, limit, search
    )

    result = []
    for item in projects_with_tasks:
        result.append({
            "project": {
                "id": item['project'].id,
                "name": item['project'].name,
                "description": item['project'].description,
                "created_at": item['project'].created_at,
                "updated_at": item['project'].updated_at,
                "created_by": item['project'].created_by,
            },
            "tasks": [
                {
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "status": task.status,
                    "project_id": task.project_id,
                    "assigned_to": task.assigned_to,
                    "due_date": task.due_date,
                    "created_at": task.created_at,
                }
                for task in item['tasks']
            ]
        })

    return result


@router.get(
    "/{project_id}",
    response_model=ProjectResponse,
    status_code=status.HTTP_200_OK,
    responses={404: {"detail": "Project not found"}, 403: {"detail": "Not authorized"}},
)
def get_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectResponse:
    check_project_access(project_id, current_user, db)
    project_service = ProjectService(db)
    return project_service.get_project(project_id)


@router.put(
    "/{project_id}",
    response_model=ProjectResponse,
    status_code=status.HTTP_200_OK,
)
def update_project(
    project_id: int,
    project_update: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProjectResponse:
    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can update projects")

    check_project_access(project_id, current_user, db)
    project_service = ProjectService(db)
    return project_service.update_project(project_id, project_update)


@router.delete(
    "/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role.value != "admin":
        raise ForbiddenException("Only admins can delete projects")

    check_project_access(project_id, current_user, db)
    project_service = ProjectService(db)
    project_service.delete_project(project_id)
