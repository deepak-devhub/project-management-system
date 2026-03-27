import logging
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.repositories.project_repo import ProjectRepository
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.utils.exceptions import NotFoundException, DatabaseException

logger = logging.getLogger(__name__)


class ProjectService:
    def __init__(self, db: Session):
        self.project_repo = ProjectRepository(db)

    def create_project(self, project: ProjectCreate, created_by: int):
        try:
            created_project = self.project_repo.create(
                name=project.name, description=project.description, created_by=created_by
            )
            logger.info(f"Project created: {created_project.id}")
            return created_project
        except Exception as e:
            logger.error(f"Error creating project: {e}")
            raise DatabaseException("Failed to create project")

    def get_project(self, project_id: int):
        project = self.project_repo.get_by_id(project_id)
        if not project:
            raise NotFoundException(f"Project with id {project_id} not found")
        return project

    def get_user_projects(self, user_id: int, user_role: str, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        if user_role == "admin":
            return self.project_repo.get_all(skip, limit, search)
        elif user_role == "developer":
            return self.project_repo.get_by_developer_tasks(user_id, skip, limit, search)
        return []

    def count_user_projects(self, user_id: int, user_role: str, search: Optional[str] = None) -> int:
        if user_role == "admin":
            return self.project_repo.count_all(search)
        elif user_role == "developer":
            return self.project_repo.count_by_developer_tasks(user_id, search)
        return 0

    def update_project(self, project_id: int, project_update: ProjectUpdate):
        project = self.get_project(project_id)
        try:
            updated_project = self.project_repo.update(
                project_id, **project_update.model_dump(exclude_unset=True)
            )
            logger.info(f"Project updated: {project_id}")
            return updated_project
        except Exception as e:
            logger.error(f"Error updating project: {e}")
            raise DatabaseException("Failed to update project")

    def delete_project(self, project_id: int) -> bool:
        project = self.get_project(project_id)
        result = self.project_repo.delete(project_id)
        if result:
            logger.info(f"Project deleted: {project_id}")
        return result

    def get_projects(self, skip: int = 0, limit: int = 10):
        return self.project_repo.get_all(skip, limit)

    def get_developer_projects(self, user_id: int, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        return self.project_repo.get_by_developer_tasks(user_id, skip, limit, search)

    def count_developer_projects(self, user_id: int, search: Optional[str] = None) -> int:
        return self.project_repo.count_by_developer_tasks(user_id, search)

    def get_all(self, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        return self.project_repo.get_all(skip, limit, search)

    def count_all(self, search: Optional[str] = None) -> int:
        return self.project_repo.count_all(search)

    def get_developer_projects_with_tasks(self, developer_id: int, skip: int = 0, limit: int = 10, search: Optional[str] = None):
        return self.project_repo.get_developer_projects_with_tasks(developer_id, skip, limit, search)
